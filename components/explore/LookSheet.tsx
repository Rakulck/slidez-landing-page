"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MutableRefObject,
  type PointerEvent,
} from "react";
import dynamic from "next/dynamic";
import { Dialog } from "radix-ui";
import { lookPrompt, type Look } from "@/lib/explore-looks";
import type { WtwFlowScreen } from "@/components/features/ai-stylist/wtw";
import { LoaderDockContext, type LoaderDock } from "@/components/features/ai-stylist/wtw/loader-dock";
import { useAvatarPicker, type AvatarPickerState } from "./AvatarPicker";
import "./explore.css";
import "./look.css";
import "./look-sheet.css";

/* The AI Stylist is only fetched once someone presses "Style this look". */
const loadStylist = () => import("@/components/features/ai-stylist/StylistTool");
const StylistTool = dynamic(loadStylist, { ssr: false });

type Run = { key: number; prompt: string; gender: "Women" | "Men"; modelId?: string; photo?: string };

const POSITIONS: Record<string, string> = { "0": "d0", "1": "dp1", "-1": "dm1" };

const Sparkle = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" />
  </svg>
);

/**
 * Keeps the sheet (and its footer button) above the on-screen keyboard. Phones either shrink the
 * visual viewport or leave the keyboard covering the layout viewport; both show up here.
 */
function useKeyboardInset(ref: MutableRefObject<HTMLElement | null>) {
  useEffect(() => {
    const vv = window.visualViewport;
    const el = ref.current;
    if (!vv || !el) return;
    const update = () => {
      // pinch-zoom also shrinks the visual viewport; only react to the keyboard
      const kb = vv.scale > 1.01 ? 0 : Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.setProperty("--ls-kb", `${Math.round(kb)}px`);
      if (kb > 0) el.style.setProperty("--ls-vh", `${Math.round(vv.height)}px`);
      else el.style.removeProperty("--ls-vh");
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [ref]);
}

/**
 * Makes the expanded sheet behave as a modal: everything around it is inert and the page cannot
 * scroll. Done by hand because the dialog also has to stay mounted as a small, non-modal card when
 * minimised (Radix remounts the content, losing the run, if `modal` is switched).
 */
function useModalWhile(el: HTMLElement | null, active: boolean) {
  useEffect(() => {
    if (!el || !active) return;
    const inerted: HTMLElement[] = [];
    for (let node = el; node !== document.body && node.parentElement; node = node.parentElement) {
      for (const sib of Array.from(node.parentElement.children)) {
        if (sib === node || !(sib instanceof HTMLElement) || sib.inert || sib.classList.contains("ls-ov")) continue;
        sib.inert = true;
        inerted.push(sib);
      }
    }
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const padding = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    // restoring from the minimised card (or from a card in the grid) leaves focus outside
    if (!el.contains(document.activeElement)) el.querySelector<HTMLElement>(".ls-top .ls-ib")?.focus({ preventScroll: true });
    return () => {
      inerted.forEach((node) => (node.inert = false));
      root.style.overflow = overflow;
      document.body.style.paddingRight = padding;
    };
  }, [el, active]);
}

/**
 * "Choose a model": the avatars stand in a shallow V and take all the height the sheet has left.
 * The active one is centred, larger and lower; tap another, use the arrow keys or swipe to bring
 * it to the centre. The Woman / Man toggle sits beside the heading, "Upload your photo" beside the
 * models (under them on narrow phones).
 */
function ModelStage({ picker }: { picker: AvatarPickerState }) {
  const { gender, knob, setKnob, photo, items, active, error, announce, radios, fileRef, step, choose, pickGender, onFile } = picker;
  const headingId = useId();
  const n = items.length;
  const swipeX = useRef<number | null>(null);

  const onKeyDown = (e: KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    step(k);
  };

  return (
    <div className="ls-pick">
      <div className="ls-pick-h">
        <h3 id={headingId}>Choose a model</h3>
        <div
          className={`ls-tg ex-glass ${knob}`}
          style={{ "--i": gender === "men" ? 1 : 0 } as CSSProperties}
          role="group"
          aria-label="Model set"
          onAnimationEnd={() => setKnob("")}
        >
          <span className="ls-knob" aria-hidden="true" />
          {(["women", "men"] as const).map((g) => (
            <button key={g} type="button" aria-pressed={gender === g} onClick={() => pickGender(g)}>
              {g === "women" ? "Woman" : "Man"}
            </button>
          ))}
        </div>
      </div>

      <div className="ls-stage">
        <div
          className="ls-vv"
          role="radiogroup"
          aria-labelledby={headingId}
          onPointerDown={(e) => {
            swipeX.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (swipeX.current === null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) >= 40) step(dx < 0 ? 1 : -1);
          }}
        >
          {items.map((item, i) => {
            let d = (i - active + n) % n;
            if (d > n / 2) d -= n;
            return (
              <button
                key={item.key}
                ref={(el) => {
                  radios.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={d === 0}
                aria-label={item.label}
                tabIndex={d === 0 ? 0 : -1}
                className={`ls-m ${item.isPhoto ? "photo " : ""}${POSITIONS[String(d)] ?? "far"}`}
                onClick={() => choose(i)}
                onKeyDown={onKeyDown}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt="" draggable={false} />
              </button>
            );
          })}
        </div>

        <p className="ls-sel" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          Selected
        </p>

        <label className="ls-up ex-glass">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 15V3M7 8l5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
          </svg>
          <span>{photo ? "Change photo" : "Upload your photo"}</span>
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} />
        </label>
      </div>

      {error && (
        <p className="lk-err" role="alert">
          {error}
        </p>
      )}
      <p className="ex-sr" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

type PanelProps = {
  look: Look;
  occasion: string;
  contentRef: MutableRefObject<HTMLElement | null>;
  minimized: boolean;
  onMinimizedChange: (minimized: boolean) => void;
};

function SheetPanel({ look, occasion, contentRef, minimized, onMinimizedChange }: PanelProps) {
  const [prompt, setPrompt] = useState(() => lookPrompt(look, occasion));
  const [run, setRun] = useState<Run | null>(null);
  const [flow, setFlow] = useState<WtwFlowScreen>("input");
  const [lookReady, setLookReady] = useState(false);
  const onLookReady = useCallback(() => setLookReady(true), []);
  // while the styling animation runs, the minimised card is the animation itself
  const [loader, setLoader] = useState<Parameters<LoaderDock["register"]>[0]>(null);
  const dock = useMemo<LoaderDock>(() => ({ docked: minimized, register: setLoader }), [minimized]);
  const picker = useAvatarPicker(look.audience);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sawFlow = useRef(false);
  const firstView = useRef(true);
  const dragY = useRef<number | null>(null);
  const expandRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (minimized) expandRef.current?.focus({ preventScroll: true });
  }, [minimized]);

  useKeyboardInset(contentRef);

  const running = !!run;

  /* when the view changes, move focus to the heading so screen readers hear where they are */
  useEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    titleRef.current?.focus({ preventScroll: true });
    bodyRef.current?.scrollTo({ top: 0 });
  }, [running]);

  useEffect(() => {
    if (running) void loadStylist();
  }, [running]);

  const onFlow = useCallback((s: WtwFlowScreen) => {
    setFlow(s);
    if (s !== "input") sawFlow.current = true;
  }, []);

  /* "New look" inside the result sends the Stylist back to its input: land on our picker instead */
  useEffect(() => {
    if (run && flow === "input" && sawFlow.current) {
      sawFlow.current = false;
      setRun(null);
    }
  }, [run, flow]);

  const goBack = () => {
    setRun(null);
    setFlow("input");
    sawFlow.current = false;
  };

  /* an empty prompt falls back to the one the sheet opened with */
  const start = () => {
    const text = prompt.trim() || lookPrompt(look, occasion);
    const sel = picker.selected;
    sawFlow.current = false;
    setLookReady(false);
    setFlow("input");
    setRun({
      key: (run?.key ?? 0) + 1,
      prompt: text,
      gender: picker.gender === "men" ? "Men" : "Women",
      modelId: sel && !sel.isPhoto ? sel.key : undefined,
      photo: sel?.isPhoto ? sel.src : undefined,
    });
  };

  /* drag the handle down to minimise; letting go early springs it back */
  const grabDown = (e: PointerEvent<HTMLDivElement>) => {
    dragY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (contentRef.current) contentRef.current.dataset.drag = "";
  };
  const grabMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragY.current === null) return;
    contentRef.current?.style.setProperty("--ls-dy", `${Math.max(0, e.clientY - dragY.current)}px`);
  };
  const grabUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragY.current === null) return;
    const dy = e.clientY - dragY.current;
    dragY.current = null;
    const el = contentRef.current;
    if (el) delete el.dataset.drag;
    el?.style.removeProperty("--ls-dy");
    if (dy > 110) onMinimizedChange(true);
  };

  const status = !running
    ? "Pick a model to style it"
    : flow === "result" || lookReady
      ? "Your look is ready"
      : flow === "loading"
        ? "Styling your look…"
        : "Getting your stylist ready…";

  return (
    <>
      {minimized && (
        <div className={loader ? "ls-mini is-dock" : "ls-mini"}>
          <button
            ref={expandRef}
            className="ls-mini-open"
            type="button"
            onClick={() => {
              // on "See my look" this also opens the result
              loader?.press();
              onMinimizedChange(false);
            }}
            aria-label={`Expand AI Stylist. ${status}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={look.src} alt="" width={look.w} height={look.h} />
            <span>
              <b>AI Stylist</b>
              <span className="ls-fi" aria-live="polite">
                {status}
              </span>
            </span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 15l6-6 6 6" />
            </svg>
          </button>
          <Dialog.Close className="ls-ib" aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" />
            </svg>
          </Dialog.Close>
        </div>
      )}

      <div className="ls-grab" aria-hidden="true" onPointerDown={grabDown} onPointerMove={grabMove} onPointerUp={grabUp} onPointerCancel={grabUp}>
        <i />
      </div>

      <div className="ls-top">
        {running && (
          <button className="ls-ib" type="button" onClick={goBack} aria-label="Back to models">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        <Dialog.Title ref={titleRef} className="ex-sr" tabIndex={-1}>
          AI Stylist
        </Dialog.Title>
        {/* the look you picked stays in view for the whole flow */}
        <div className="ls-insp">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={look.src} alt="" width={look.w} height={look.h} />
          <div>
            <span className="ls-fi">Outfit inspiration</span>
            <b>{look.caption}</b>
          </div>
        </div>
        <button className="ls-ib" type="button" onClick={() => onMinimizedChange(true)} aria-label="Minimize">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 12h12" />
          </svg>
        </button>
        <Dialog.Close className="ls-ib ls-x" aria-label="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M7 7l10 10M17 7L7 17" />
          </svg>
        </Dialog.Close>
      </div>

      <div className="ls-body" data-view={running ? "run" : "pick"} ref={bodyRef}>
        {!running && <ModelStage picker={picker} />}

        {run && (
          <div className="ls-run" data-flow={flow}>
            {flow === "input" && (
              <p className="ls-starting" role="status">
                Getting your stylist ready…
              </p>
            )}
            <div className="ls-tool">
              <LoaderDockContext.Provider value={dock}>
                <StylistTool
                  key={run.key}
                  lightTheme
                  alwaysShowPicker
                  heroStage
                  persistResult={false}
                  autoStart
                  externalPrompt={run.prompt}
                  externalPromptKey={run.key}
                  externalGender={run.gender}
                  externalModelId={run.modelId}
                  externalPhoto={run.photo}
                  submitLabel="Style me"
                  onFlowScreenChange={onFlow}
                  onLookReady={onLookReady}
                />
              </LoaderDockContext.Provider>
            </div>
          </div>
        )}
      </div>

      {!running && (
        <form
          className="ls-foot"
          onSubmit={(e) => {
            e.preventDefault();
            start();
          }}
        >
          <div className="ls-spw">
            <Sparkle />
            <label className="ex-sr" htmlFor="ls-prompt">
              Prompt
            </label>
            <input
              id="ls-prompt"
              className="ls-sp"
              type="text"
              value={prompt}
              maxLength={300}
              autoComplete="off"
              spellCheck
              placeholder="Describe how you want it styled"
              onChange={(e) => setPrompt(e.target.value)}
              onFocus={(e) => {
                // let the keyboard open, then keep the button in view above it
                const form = e.currentTarget.form;
                setTimeout(() => form?.scrollIntoView({ block: "nearest" }), 250);
              }}
            />
          </div>
          <button className="ls-go" type="submit">
            Style this look
          </button>
        </form>
      )}
    </>
  );
}

type LookSheetProps = {
  /** The look to show; null keeps the sheet closed. */
  look: Look | null;
  occasion: string;
  onClose: () => void;
  /** Collapsed to a card in the bottom-right corner; the run carries on behind it. */
  minimized: boolean;
  onMinimizedChange: (minimized: boolean) => void;
  /** The card that opened the sheet; it gets focus back on close. */
  returnFocus: MutableRefObject<HTMLElement | null>;
  /** Where to mount: inside Explore's root, so its type and focus styles apply. */
  container: HTMLElement | null;
};

/**
 * Explore's AI Stylist sheet. Tapping an inspiration opens it straight on "Choose a model", with a
 * prompt prefilled from the look and one button to style it; loading and the result happen inside
 * the sheet, without leaving /explore. While expanded it is modal, and the page behind is
 * scroll-locked and inert. The minimize button, Escape, a press on the backdrop and a drag down on
 * the handle all collapse it to a card in the bottom-right corner, leaving the page usable; only
 * the close button ends it.
 */
export default function LookSheet({ look, occasion, onClose, minimized, onMinimizedChange, returnFocus, container }: LookSheetProps) {
  const contentRef = useRef<HTMLElement | null>(null);
  const scrollY = useRef(0);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const setContentRef = useCallback((el: HTMLDivElement | null) => {
    contentRef.current = el;
    setContent(el);
  }, []);
  useModalWhile(content, !!look && !minimized);
  // keep the last look rendered while the sheet slides away
  const [shown, setShown] = useState<Look | null>(look);
  if (look && look !== shown) setShown(look);

  useEffect(() => {
    if (look && !minimized) scrollY.current = window.scrollY;
  }, [look, minimized]);

  if (!container) return null;

  return (
    <Dialog.Root modal={false} open={!!look} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal container={container}>
        {/* Radix renders no overlay for a non-modal dialog */}
        <div className="ls-ov" data-state={look ? "open" : "closed"} hidden={minimized} aria-hidden="true" onClick={() => onMinimizedChange(true)} />
        <Dialog.Content
          ref={setContentRef}
          className="ls"
          data-min={minimized ? "" : undefined}
          aria-describedby={undefined}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => {
            // only the close button ends a run: Escape tucks the sheet into the corner
            e.preventDefault();
            if (!minimized) onMinimizedChange(true);
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            // closed from the minimised card: the page may have moved on, so leave it be
            if (minimized) return;
            // back to the card that was tapped, with the grid exactly where it was
            returnFocus.current?.focus({ preventScroll: true });
            if (Math.abs(window.scrollY - scrollY.current) > 1) window.scrollTo({ top: scrollY.current, behavior: "instant" });
          }}
        >
          {shown && (
            <SheetPanel
              key={shown.id}
              look={shown}
              occasion={occasion}
              contentRef={contentRef}
              minimized={minimized}
              onMinimizedChange={onMinimizedChange}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
