"use client";

import { useEffect, type RefObject } from "react";

/**
 * A resting point inside the pinned scene, in pixels scrolled into `.pg`.
 * `from`–`to` is the range where the beat is fully settled: a position inside
 * it counts as "at" this stop, so the next gesture moves on to the next beat.
 * Scrolling up only lands on `featureEnd` stops: one per feature, fully revealed.
 */
export type ScrollStop = {
  at: number;
  from: number;
  to: number;
  featureEnd?: boolean;
  /** Length of the move down into this stop. Default: by distance. */
  ms?: number;
  /** Length of the move up out of this stop. Default: by distance. */
  upMs?: number;
};

type Options = {
  stops: ScrollStop[];
};

const DESKTOP_QUERY = "(min-width: 1101px)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Wheel distance that starts a step. Tiny, so even a light flick moves on. */
const TRIGGER_PX = 10;
/** A break this short in wheel input → the next event starts a new gesture. */
const GESTURE_GAP_MS = 120;
/**
 * A new swipe can land on top of the last one's momentum with no break at all.
 * It shows as momentum that has died down and then speeds up again.
 */
const DECAYED_RATIO = 0.5;
const REACCEL_RATIO = 2;
const REACCEL_MIN_PX = 12;
/** A swipe's own ramp-up is over after this long. */
const REACCEL_AFTER_MS = 250;
/** Brief rest on the arrived stop before a queued step starts. */
const PAUSE_MS = 60;
/** Scroll moved this far from where the tween put it → someone else is scrolling. */
const DRIFT_PX = 2;
const EPS = 2;

const easeInOutSine = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;

/** ~450ms for a short beat up to ~1000ms for the longest moves (~1800px). */
const durationFor = (d: number) => {
  if (d < 450) return Math.max(450, (d / 450) * 650);
  return Math.min(1000, 650 + ((d - 450) / (1780 - 450)) * 350);
};

const normalizeDelta = (e: WheelEvent) => {
  if (e.deltaMode === 1) return e.deltaY * 16;
  if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
  return e.deltaY;
};

const STEP_KEYS = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp"]);

const keyDirection = (e: KeyboardEvent) => {
  switch (e.key) {
    case " ":
      return e.shiftKey ? -1 : 1;
    case "PageDown":
    case "ArrowDown":
      return 1;
    default:
      return -1;
  }
};

/** Distance the browser itself would scroll for this key. */
const nativeKeyDistance = (e: KeyboardEvent) =>
  e.key === "ArrowDown" || e.key === "ArrowUp"
    ? 40
    : Math.max(window.innerHeight * 0.875, window.innerHeight - 40);

/** Elements that use all of these keys themselves. */
const OWNS_KEYS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), ' +
  '[role="textbox"], [role="slider"], [role="listbox"], [role="combobox"], ' +
  '[role="menu"], [role="radiogroup"], [role="tablist"]';
/** Elements that use only Space (activation); arrows and paging still scroll. */
const OWNS_SPACE =
  'button, summary, [role="button"], [role="checkbox"], [role="switch"]';

const targetOwnsKey = (target: EventTarget | null, key: string) =>
  target instanceof Element &&
  (target.closest(OWNS_KEYS) !== null ||
    (key === " " && target.closest(OWNS_SPACE) !== null));

/**
 * Desktop-only stepped scrolling through the pinned hero scene.
 *
 * Any wheel swipe, however small, or key press tweens `window.scrollY`: down to
 * the next stop, up to the previous feature. The scene's own scroll-driven
 * timelines follow along, and input is held until the move has finished. The momentum tail of a swipe
 * never starts a second step.
 * From the last stop down (FAQ, CTA, footer) scrolling is native. Mobile widths and
 * reduced motion keep native scrolling everywhere, with no listeners attached.
 * Nothing ever snaps on its own: anchors, restored positions and back/forward
 * are left where the browser puts them.
 */
export function useStepScroll(
  pgRef: RefObject<HTMLElement | null>,
  { stops }: Options,
) {
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const reducedMq = window.matchMedia(REDUCED_QUERY);

    let attached = false;
    let locked = false;
    let rafId = 0;
    let releaseTimer = 0;
    let tweenEnd = 0;
    let lastSet = -1;
    /** One step waiting behind the current tween (a new swipe or key press). */
    let queued = 0;

    // Wheel gestures. A gesture that already caused a step, or that was still
    // running while the page was locked, never causes another one. This keeps
    // momentum tails out without waiting for the wheel to go quiet.
    let lastWheel = 0;
    let accum = 0;
    let gestureId = 0;
    let consumedId = -1;
    let lastSign = 0;
    let recent: number[] = [];
    let gStart = 0;
    let gPeak = 0;
    let gDecayed = false;

    const pgTop = () => {
      const pg = pgRef.current;
      return pg ? pg.getBoundingClientRect().top + window.scrollY : 0;
    };
    /** Scroll position measured from the top of `.pg`. */
    const current = () => window.scrollY - pgTop();
    /** The last stop. From here down (FAQ, CTA, footer) the page scrolls natively. */
    const last = stops[stops.length - 1];
    const sceneEnd = last.at;

    // Anything past the last stop is below it, so scrolling up lands back on it.
    const stepStops = [...stops.slice(0, -1), { ...last, to: last.at }];

    const targetFor = (dir: number, s: number) => {
      const list = stepStops;
      if (dir > 0) return list.find((st) => st.from > s + EPS) ?? null;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].featureEnd && list[i].to < s - EPS) return list[i];
      }
      return s > EPS ? list[0] : null;
    };

    const stopTween = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const unlock = () => {
      window.clearTimeout(releaseTimer);
      locked = false;
    };

    /** Someone else took over (anchor, history, scrollbar, resize): let go. */
    const abort = () => {
      stopTween();
      queued = 0;
      unlock();
    };

    const tryRelease = () => {
      const readyAt = tweenEnd + PAUSE_MS;
      const now = performance.now();
      if (now < readyAt) {
        releaseTimer = window.setTimeout(tryRelease, readyAt - now + 2);
        return;
      }
      unlock();
      // A new swipe or key press arrived during the step: go on to the next.
      const next = queued;
      queued = 0;
      if (next) step(next);
    };

    const tweenTo = (target: number, duration?: number) => {
      const top = pgTop();
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const startY = window.scrollY;
      const endY = Math.min(maxScroll, Math.max(0, top + target));
      const dist = Math.abs(endY - startY);
      if (dist < 1) return;

      locked = true;
      window.clearTimeout(releaseTimer);
      stopTween();

      const ms = duration ?? durationFor(dist);
      const t0 = performance.now();
      lastSet = startY;

      const frame = (now: number) => {
        if (Math.abs(window.scrollY - lastSet) > DRIFT_PX) {
          abort();
          return;
        }
        const t = Math.min(1, (now - t0) / ms);
        const y = startY + (endY - startY) * easeInOutSine(t);
        window.scrollTo({ top: y, behavior: "instant" });
        lastSet = window.scrollY;

        if (t < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          rafId = 0;
          tweenEnd = performance.now();
          tryRelease();
        }
      };
      rafId = requestAnimationFrame(frame);
    };

    const step = (dir: number) => {
      const s = current();
      const target = targetFor(dir, s);
      if (!target) return;
      const leaving = stepStops.find((st) => Math.abs(st.at - s) <= EPS);
      tweenTo(target.at, dir > 0 ? target.ms : leaving?.upMs);
    };

    /** Splits the wheel stream into gestures. */
    const trackGesture = (dy: number, now: number) => {
      const mag = Math.abs(dy);
      const sign = Math.sign(dy);
      // Two rises in a row, so one oversized (merged) event doesn't count.
      const [before, prev] = recent.slice(-2);
      const reaccelerated =
        gDecayed &&
        now - gStart > REACCEL_AFTER_MS &&
        mag >= REACCEL_MIN_PX &&
        mag > prev &&
        prev > before &&
        mag > before * REACCEL_RATIO;
      if (now - lastWheel > GESTURE_GAP_MS || sign !== lastSign || reaccelerated) {
        gestureId++;
        recent = [];
        accum = 0;
        gStart = now;
        gPeak = 0;
        gDecayed = false;
      }
      gPeak = Math.max(gPeak, mag);
      if (mag < gPeak * DECAYED_RATIO) gDecayed = true;
      recent.push(mag);
      if (recent.length > 2) recent.shift();
      lastSign = sign;
      lastWheel = now;
    };

    /** Adds this event to the gesture. True once it has moved far enough. */
    const swipeDone = (dy: number) => {
      accum += dy;
      if (Math.abs(accum) < TRIGGER_PX) return false;
      consumedId = gestureId;
      accum = 0;
      return true;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // trackpad pinch-zoom
      const dy = normalizeDelta(e);
      if (dy === 0 || Math.abs(e.deltaX) > Math.abs(dy)) return;

      // The event's own time, so a busy main thread can't fake a break.
      trackGesture(dy, e.timeStamp);

      if (locked) {
        e.preventDefault();
        // Momentum of the swipe that started this step is ignored. A clearly
        // new swipe queues exactly one step, which starts when this one ends.
        if (gestureId !== consumedId && swipeDone(dy)) queued = Math.sign(dy);
        return;
      }

      const s = current();
      const inScene = s < sceneEnd - 1;
      const crossesUp = dy < 0 && s + dy < sceneEnd - 1;
      const consumed = gestureId === consumedId;

      if (!inScene && !crossesUp) {
        // FAQ and below scroll natively, except the momentum of the swipe
        // that just brought the page to the last stop.
        if (consumed) e.preventDefault();
        return;
      }

      e.preventDefault();
      if (consumed) return;

      // Scrolling up from below reaches the scene: settle on its last stop.
      if (!inScene && s > sceneEnd + 1) {
        consumedId = gestureId;
        step(-1);
        return;
      }

      if (swipeDone(dy)) step(Math.sign(dy));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !STEP_KEYS.has(e.key)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.shiftKey && e.key !== " ") return;
      if (targetOwnsKey(e.target, e.key)) return;

      const dir = keyDirection(e);
      const s = current();
      const inScene = s < sceneEnd - 1;
      const crossesUp = dir < 0 && s - nativeKeyDistance(e) < sceneEnd - 1;
      if (!locked && !inScene && !crossesUp) return;

      // Held keys: swallow the repeats so the browser doesn't auto-scroll,
      // and require a release before the next step.
      e.preventDefault();
      if (e.repeat) return;
      if (locked) queued = dir;
      else step(dir);
    };

    const onExternalNav = () => {
      if (locked) abort();
    };

    const onVisibility = () => {
      if (document.hidden && locked) abort();
    };

    const attach = () => {
      if (attached) return;
      attached = true;
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("hashchange", onExternalNav);
      window.addEventListener("popstate", onExternalNav);
      window.addEventListener("resize", onExternalNav);
      document.addEventListener("visibilitychange", onVisibility);
    };

    const detach = () => {
      if (!attached) return;
      attached = false;
      abort();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("hashchange", onExternalNav);
      window.removeEventListener("popstate", onExternalNav);
      window.removeEventListener("resize", onExternalNav);
      document.removeEventListener("visibilitychange", onVisibility);
    };

    const sync = () => {
      if (desktopMq.matches && !reducedMq.matches) attach();
      else detach();
    };

    sync();
    desktopMq.addEventListener("change", sync);
    reducedMq.addEventListener("change", sync);

    return () => {
      desktopMq.removeEventListener("change", sync);
      reducedMq.removeEventListener("change", sync);
      detach();
    };
  }, [pgRef, stops]);
}
