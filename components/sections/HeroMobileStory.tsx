"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { trackDownloadClick } from "@/lib/gtag";
import { HWS_LOOKS, HWS_COPY, OFFICE_LOOK, bracket } from "./HowWeStyle";
import { PieceThumb, shareContentFor } from "./ShareInspiration";
import { AVATAR_LOOKS, type AvatarId } from "@/lib/avatar-looks";
import { OCCASION_LABELS, type StylistSelection } from "./stylist-examples";
import { OUTFIT_READY, outfitReady, slotClip } from "./outfit-image";
import { EXPLORE_COPY, ExploreStrip } from "./ExploreStage";
import { BROWSE_HREF } from "@/lib/features";
import "./hero-mobile-story.css";

export const STORY_BEATS = 11;
/** Scroll before the story starts: the hero's copy fades out and its character moves into place. */
export const HERO_BEATS = 1;
export const STORY_TOTAL_BEATS = HERO_BEATS + STORY_BEATS;
/** Beat position where each act becomes the current one (used for nav anchors). */
export const STORY_ACT_B = { how: 0.1, ai: 3.15, share: 6.15, explore: 9.25 } as const;

const EXPLORE_HREF = "/ai-stylist";
const CREATE_HREF = "/ai-outfit-generator";
const DOWNLOAD_URL = "/download";

/* The hero stage box in the desktop 1440x900 frame; every annotation reuses those coordinates. */
const BOX = { x: 510, y: 174, w: 420, h: 650 };
const pos = (x: number, y: number) => ({
  left: `${(((x - BOX.x) / BOX.w) * 100).toFixed(2)}%`,
  top: `${(((y - BOX.y) / BOX.h) * 100).toFixed(2)}%`,
});

type Props = Omit<StylistSelection, "avatar"> & {
  gender: "w" | "m";
  lookId: string;
  explorePick: string;
  onExplorePick: (id: string) => void;
};

type Fx = "rise" | "left" | "right" | "scale" | "fade" | "draw";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const win = (b: number, a: number, c: number) => {
  const t = clamp((b - a) / (c - a));
  return 1 - Math.pow(1 - t, 3);
};

/** Declarative reveal window, in beat units: fades in over [a, c], optionally out over [o, p]. */
const at = (a: number, c: number, o?: number, p?: number, fx: Fx = "rise") => ({
  "data-in": `${a},${c}`,
  ...(o !== undefined && p !== undefined ? { "data-out": `${o},${p}` } : {}),
  "data-fx": fx,
});

const ACT_END_OUT = [2.8, 2.97] as const;
const hwsOut = (a: number, c: number, fx: Fx = "fade") =>
  at(a, c, ACT_END_OUT[0], ACT_END_OUT[1], fx);
const aisOut = (a: number, c: number, fx: Fx = "scale") =>
  at(a, c, 5.8, 5.97, fx);

const beat = (j: number, last = false) => ({
  ...(j === 0
    ? at(-0.2, -0.05, 0.82, 0.95)
    : at(j - 0.05, j + 0.1, last ? undefined : j + 0.82, last ? undefined : j + 0.95)),
  "data-beat": "",
});

/** Beat where each act's outfit starts to wipe in. Share (2) waits until the photo is sent. */
const OUTFIT_FROM: Record<number, number> = { 1: 2.82, 2: 7.9, 3: 8.82 };

const ACTS = [
  { eyebrow: "HOW WE STYLE", title: "Every Piece. Considered." },
  { eyebrow: "AI STYLIST", title: "Your Plans. Styled." },
  { eyebrow: "SHARE INSPIRATION", title: "Share the Look. Find the Pieces.", long: true },
  { eyebrow: EXPLORE_COPY.eyebrow, title: EXPLORE_COPY.title },
] as const;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

type Node = {
  el: HTMLElement | SVGElement;
  a: number;
  c: number;
  o: number;
  p: number;
  fx: Fx;
  beat: boolean;
  on: boolean;
  /** Last applied progress, so an unchanged node costs nothing on a scroll frame. */
  ltin: number;
  ltout: number;
};

export default function HeroMobileStory({
  gender,
  lookId,
  occasion,
  shown,
  onChoose,
  explorePick,
  onExplorePick,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hws = HWS_LOOKS[lookId] ?? OFFICE_LOOK;
  const avatar = lookId as AvatarId;
  const share = shareContentFor(gender, avatar);
  const example = AVATAR_LOOKS[avatar].stylist[shown];
  const stylistTags = example.tags;

  useEffect(() => {
    const root = rootRef.current;
    const pg = root?.closest<HTMLElement>(".pg");
    const pin = pg?.querySelector<HTMLElement>(".pin");
    const hs = pg?.querySelector<HTMLElement>(".hs");
    const stage = hs?.querySelector<HTMLElement>(".stage");
    const fig = root?.querySelector<HTMLElement>(".ms-fig");
    if (!root || !pg || !pin || !hs || !stage || !fig) return;

    root.classList.add("ms-js");
    const nodes: Node[] = Array.from(
      root.querySelectorAll<HTMLElement | SVGElement>("[data-in]"),
    ).map((el) => {
      const [a, c] = el.getAttribute("data-in")!.split(",").map(Number);
      const out = el.getAttribute("data-out");
      const [o, p] = out ? out.split(",").map(Number) : [Infinity, Infinity];
      return {
        el,
        a,
        c,
        o,
        p,
        fx: (el.getAttribute("data-fx") as Fx) || "rise",
        beat: el.hasAttribute("data-beat"),
        on: true,
        ltin: -1,
        ltout: -1,
      };
    });

    /* Hero furniture that leaves as the story begins: [element, fade-out window start, end]. */
    const leaving = [".mh", ".copy", ".looks", ".tgw", ".act", ".floor"]
      .map((sel, i) => [hs.querySelector<HTMLElement>(sel), -1 + i * 0.015, -0.55 + i * 0.015] as const)
      .filter((x): x is readonly [HTMLElement, number, number] => !!x[0]);

    /* Later acts' outfits, last first: each wipes in over the one before. */
    const outfits = Array.from(
      stage.querySelectorAll<HTMLElement>(".story-fig"),
    )
      .map((el) => ({ el, from: OUTFIT_FROM[Number(el.dataset.act)] }))
      .reverse();

    let nat = { x: 0, y: 0, w: 1 };
    let tgt = { x: 0, y: 0, w: 1 };
    const measure = () => {
      if (!root.offsetHeight) return;
      const prev = stage.style.transform;
      stage.style.transform = "none";
      const f = pin.getBoundingClientRect();
      const a = stage.getBoundingClientRect();
      const t = fig.getBoundingClientRect();
      nat = { x: a.left - f.left, y: a.top - f.top, w: a.width || 1 };
      tgt = { x: t.left - f.left, y: t.top - f.top, w: t.width || 1 };
      stage.style.transform = prev;
    };

    const clearHero = () => {
      for (const n of nodes) {
        n.ltin = -1;
        n.ltout = -1;
      }
      stage.style.transform = "";
      stage.style.pointerEvents = "";
      stage.style.removeProperty("--base-clip");
      for (const { el } of outfits) {
        el.style.opacity = "";
        el.style.visibility = "";
        el.style.clipPath = "";
      }
      for (const [el] of leaving) {
        el.style.opacity = "";
        el.style.translate = "";
        el.style.visibility = "";
        el.style.pointerEvents = "";
      }
    };

    let raf = 0;
    let wasOn = false;
    let stale = false;
    const render = () => {
      raf = 0;
      const span = pg.offsetHeight - pin.offsetHeight;
      if (!root.offsetHeight || span <= 0) {
        if (wasOn) clearHero();
        wasOn = false;
        return;
      }
      if (!wasOn || stale) {
        wasOn = true;
        stale = false;
        measure();
      }
      const b =
        clamp(-pg.getBoundingClientRect().top / span) * STORY_TOTAL_BEATS -
        HERO_BEATS;

      /* hand-off: the hero's own character glides into the story's figure slot */
      const h = clamp((b + 0.95) / 0.85);
      const e = h < 0.5 ? 2 * h * h : 1 - Math.pow(-2 * h + 2, 2) / 2;
      const k = tgt.w / nat.w;
      stage.style.transform = e
        ? `translate(${(tgt.x - nat.x) * e}px, ${(tgt.y - nat.y) * e}px) scale(${1 + (k - 1) * e})`
        : "";
      stage.style.pointerEvents = b > -0.97 ? "none" : "";

      let cut = 0;
      for (const { el, from } of outfits) {
        // an outfit still loading leaves the one before it in place
        const shown = outfitReady(el) ? clamp((b - from) / 0.28) : 0;
        const visible = shown > 0 && cut < 1;
        el.style.opacity = visible ? "1" : "";
        el.style.visibility = visible ? "visible" : "";
        el.style.clipPath = visible ? slotClip(el, cut, shown) : "";
        cut = Math.max(cut, shown);
      }
      if (cut > 0) stage.style.setProperty("--base-clip", `inset(${cut * 100}% 0 0 0)`);
      else stage.style.removeProperty("--base-clip");

      for (const [el, a, c] of leaving) {
        const t = win(b, a, c);
        el.style.opacity = t ? (1 - t).toFixed(3) : "";
        el.style.translate = t ? `0 ${(-t * 18).toFixed(1)}px` : "";
        el.style.visibility = t > 0.99 ? "hidden" : "";
        el.style.pointerEvents = t > 0.3 ? "none" : "";
      }

      for (const n of nodes) {
        const tin = win(b, n.a, n.c);
        const tout = n.o === Infinity ? 0 : win(b, n.o, n.p);
        if (tin === n.ltin && tout === n.ltout) continue;
        n.ltin = tin;
        n.ltout = tout;
        const v = tin * (1 - tout);

        if (n.fx === "draw") {
          (n.el as SVGElement).style.strokeDashoffset = String(1 - v);
          continue;
        }

        const el = n.el as HTMLElement;
        el.style.opacity = v < 0.004 ? "0" : v.toFixed(3);
        const x = n.fx === "left" ? (1 - tin) * -14 : n.fx === "right" ? (1 - tin) * 14 : 0;
        const y = n.fx === "rise" ? (1 - tin) * 12 - tout * 10 : 0;
        const s = n.fx === "scale" ? 0.6 + 0.4 * tin : 1;
        el.style.transform =
          x || y || s !== 1 ? `translate(${x}px, ${y}px) scale(${s})` : "";

        if (n.beat) {
          const on = v > 0.5;
          if (on !== n.on) {
            n.on = on;
            el.style.pointerEvents = on ? "auto" : "none";
          }
        }
      }
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    // `wasOn` stays as it is: a resize to desktop still has to run clearHero.
    const remeasure = () => {
      stale = true;
      ask();
    };

    /* Keyboard and screen-reader focus: a control inside a beat that isn't on
       screen scrolls the story to that beat. Controls stay in the tab order. */
    const onFocusIn = (e: FocusEvent) => {
      if (!(e.target instanceof Element) || !root.offsetHeight) return;
      // every animated element from the control up to the story root must be showing
      const chain: Node[] = [];
      for (let el: Element | null = e.target; el && el !== root; el = el.parentElement) {
        const n = nodes.find((x) => x.el === el);
        if (n) chain.push(n);
      }
      const span = pg.offsetHeight - pin.offsetHeight;
      if (!chain.length || span <= 0) return;
      const top = pg.getBoundingClientRect().top + window.scrollY;
      const b = clamp(-pg.getBoundingClientRect().top / span) * STORY_TOTAL_BEATS - HERO_BEATS;
      const showing = (n: Node) =>
        win(b, n.a, n.c) * (1 - (n.o === Infinity ? 0 : win(b, n.o, n.p))) > 0.5;
      if (chain.every(showing)) return;
      const from = Math.max(...chain.map((n) => n.c)) + 0.02;
      const until = Math.min(...chain.map((n) => n.o)); // Infinity when nothing fades out
      const target = Number.isFinite(until) ? Math.min(from, (from + until) / 2) : from;
      window.scrollTo({
        top: top + ((target + HERO_BEATS) / STORY_TOTAL_BEATS) * span,
        behavior: "instant",
      });
    };

    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", remeasure);
    hs.addEventListener(OUTFIT_READY, ask);
    root.addEventListener("focusin", onFocusIn);
    const ro = new ResizeObserver(remeasure);
    ro.observe(hs);
    ro.observe(root);
    document.fonts?.ready.then(remeasure);
    render();
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", remeasure);
      hs.removeEventListener(OUTFIT_READY, ask);
      root.removeEventListener("focusin", onFocusIn);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      clearHero();
      root.classList.remove("ms-js");
    };
  }, [lookId, gender, explorePick, shown]);

  const colorDot = pos(...hws.colorDot);
  const layerDot = pos(...hws.layerDot);
  const colorY = pos(0, hws.colorDot[1]).top;
  const layerY = pos(0, hws.layerFrom[1]).top;

  return (
    <div ref={rootRef} className="pg-mobile-story">
      <div className="ms-stage">
          <div className="ms-head">
            {ACTS.map((act, k) => (
              <div
                key={act.title}
                className="ms-act"
                {...(k === 0
                  ? at(-0.45, -0.1, 2.82, 2.95)
                  : at(3 * k - 0.05, 3 * k + 0.1, k < ACTS.length - 1 ? 3 * k + 2.82 : undefined, k < ACTS.length - 1 ? 3 * k + 2.95 : undefined))}
              >
                <p className="ms-eyebrow">{act.eyebrow}</p>
                <h2 className={"long" in act ? "ms-title ms-title-long" : "ms-title"}>{act.title}</h2>
              </div>
            ))}
          </div>

          <div className="ms-fig">
            <i className="ms-floor" {...at(-0.3, -0.05)} />

            <svg
              className="ms-guides"
              viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`}
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                className="ms-draw"
                pathLength={1}
                x1={558}
                y1={hws.colorDot[1]}
                x2={hws.colorDot[0]}
                y2={hws.colorDot[1]}
                {...hwsOut(0.2, 0.55, "draw")}
              />
              <path className="ms-draw" pathLength={1} d={bracket(hws.fitX, hws.fits[0])} {...hwsOut(1.08, 1.35, "draw")} />
              <path className="ms-draw" pathLength={1} d={bracket(hws.fitX, hws.fits[1])} {...hwsOut(1.15, 1.42, "draw")} />
              <line
                className="ms-draw"
                pathLength={1}
                x1={hws.layerFrom[0]}
                y1={hws.layerFrom[1]}
                x2={hws.layerDot[0]}
                y2={hws.layerDot[1]}
                {...hwsOut(2.25, 2.5, "draw")}
              />
            </svg>

            {/* How we style: dots, swatches in the left margin, pieces in the right margin */}
            <i className="ms-dot" style={{ ...colorDot }} {...hwsOut(0.5, 0.6)} />
            <i className="ms-dot" style={{ ...layerDot }} {...hwsOut(2.45, 2.55)} />

            <div className="ms-sw" style={{ top: colorY }}>
              {hws.swatches.map((hex, i) => (
                <i key={i} style={{ background: hex }} {...hwsOut(0.05 + i * 0.07, 0.25 + i * 0.07, "scale")} />
              ))}
            </div>

            <div className="ms-flats" style={{ top: layerY }}>
              {hws.pieces.map((piece, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={piece.src}
                  className={hws.pieceKind === "chip" ? "ms-chip" : hws.pieceKind === "outfit" ? "ms-outfit" : "ms-flat"}
                  src={piece.src}
                  alt={piece.alt}
                  loading="lazy"
                  decoding="async"
                  {...hwsOut(2.05 + i * 0.05, 2.3 + i * 0.05, "right")}
                />
              ))}
            </div>

            {/* AI stylist: numbered garment dots */}
            {stylistTags.map((tag, i) => (
              <span
                key={tag.item}
                className="ms-tagdot"
                style={pos(tag.dotX, tag.top)}
                {...aisOut(4.1 + i * 0.07, 4.3 + i * 0.07)}
              >
                {i + 1}
              </span>
            ))}

            {/* Share: discover cards in the margins */}
            <div className="ms-src ms-src-l" style={{ top: "6%" }} {...at(6.1, 6.4, 6.82, 6.95, "left")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={share.pin.src} src={share.pin.src} alt={share.pin.alt} loading="lazy" decoding="async" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ms-badge" src="/share-inspiration/icon-pinterest.png" alt="" loading="lazy" />
            </div>
            <div className="ms-src ms-src-l" style={{ top: "52%" }} {...at(6.18, 6.48, 6.82, 6.95, "left")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={share.product.src} src={share.product.src} alt={share.product.alt} loading="lazy" decoding="async" />
              <svg className="ms-badge" viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 8h14l1 12H4zM8.5 10V7a3.5 3.5 0 0 1 7 0v3" />
              </svg>
            </div>
            <div className="ms-src ms-src-r" style={{ top: "22%" }} {...at(6.14, 6.44, 6.82, 6.95, "right")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={share.tiktok.src} src={share.tiktok.src} alt={share.tiktok.alt} loading="lazy" decoding="async" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ms-badge" src="/share-inspiration/icon-tiktok.png" alt="" loading="lazy" />
            </div>
          </div>

          <div className="ms-cap">
            {/* How we style */}
            <div className="ms-beat" {...beat(0)}>
              <h3>Color matching</h3>
              <p>{HWS_COPY.color}</p>
            </div>
            <div className="ms-beat" {...beat(1)}>
              <h3>Balanced proportions</h3>
              <p>{HWS_COPY.fit}</p>
            </div>
            <div className="ms-beat" {...beat(2)}>
              <h3>{hws.layerTitle ?? HWS_COPY.layerTitle}</h3>
              <p>{HWS_COPY.layer}</p>
              <Link className="ms-link" href={EXPLORE_HREF}>
                Explore AI styling <Arrow />
              </Link>
            </div>

            {/* AI stylist */}
            <div className="ms-beat" {...beat(3)}>
              <p>
                Tell us where you&rsquo;re going and what you like to wear. Our
                AI outfit generator builds a complete look with pieces you can
                shop.
              </p>
            </div>
            <div className="ms-beat" {...beat(4)}>
              <ol className="ms-legend">
                {stylistTags.map((tag, i) => (
                  <li key={tag.item} className={tag.logo ? undefined : "plain"} {...at(4.12 + i * 0.07, 4.36 + i * 0.07)}>
                    <span className="ms-n">{i + 1}</span>
                    {tag.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={tag.logo} alt="" loading="lazy" decoding="async" />
                    )}
                    <span className="ms-lt">
                      <b>{tag.item}</b>
                      {tag.brand && <i>{tag.brand}</i>}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="ms-beat" {...beat(5)}>
              <Link className="ms-prompt" href={CREATE_HREF} {...at(5.1, 5.4)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1L12 3z" />
                </svg>
                <span className="full">{example.prompt}</span>
                <em aria-label="Style this"><Arrow /></em>
              </Link>
              <div className="ms-chips" role="group" aria-label="Try an occasion" {...at(5.2, 5.5)}>
                {OCCASION_LABELS.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                   
                    aria-pressed={occasion === i}
                    onClick={() => onChoose(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="sr-only" aria-live="polite">{example.alt}</p>
              <Link className="ms-link" href={CREATE_HREF} {...at(5.3, 5.55)}>
                Create an Outfit <Arrow />
              </Link>
            </div>

            {/* Share inspiration */}
            <div className="ms-beat" {...beat(6)}>
              <h3>Find a look</h3>
            </div>
            <div className="ms-beat" {...beat(7)}>
              <h3>Share the photo</h3>
              <div className="ms-send" {...at(7.12, 7.45)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={share.instagram.src} className={share.instagram.outfit ? "crop-outfit" : undefined} src={share.instagram.src} alt={share.instagram.alt} loading="lazy" decoding="async" />
                <Arrow />
                <span className="ms-sent">
                  Sent to Slidez
                  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                </span>
              </div>
            </div>
            <div className="ms-beat" {...beat(8)}>
              <h3>Shop the pieces</h3>
              <ul className="ms-pieces">
                {share.pieces.map((piece, i) => (
                  <li key={piece.name} {...at(8.1 + i * 0.07, 8.35 + i * 0.07)}>
                    <PieceThumb key={piece.src} piece={piece} />
                    <b>{piece.name}</b>
                    {piece.brand && <i>{piece.brand}</i>}
                  </li>
                ))}
              </ul>
              <a
                className="ms-link"
                href={DOWNLOAD_URL}
                onClick={trackDownloadClick}
                data-track="story_share_cta_clicked"
                {...at(8.35, 8.6)}
              >
                Get the App <Arrow />
              </a>
            </div>

            {/* Explore */}
            <div className="ms-beat ms-explore" {...beat(9, true)}>
              <p>{EXPLORE_COPY.desc}</p>
              <ExploreStrip
                gender={gender}
                avatar={avatar}
                pick={explorePick}
                onPick={onExplorePick}
                itemProps={(i) => at(9.15 + i * 0.16, 9.4 + i * 0.16)}
              />
              <Link className="ms-link" href={BROWSE_HREF} data-track="home_explore_cta_clicked">
                {EXPLORE_COPY.cta} <Arrow />
              </Link>
            </div>
          </div>
      </div>
    </div>
  );
}
