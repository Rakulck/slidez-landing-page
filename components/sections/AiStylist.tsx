"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { AVATAR_LOOKS, type StylistTag } from "@/lib/avatar-looks";
import { OCCASION_LABELS, StylistFigure, type StylistSelection } from "./stylist-examples";
import "./ai-stylist.css";
import { slotX, slotY } from "./outfit-image";

const CREATE_HREF = "/ai-outfit-generator";

const OV_STAGE_W = 1440;
const OV_TAG_LINE = 34;
const OV_TAG_GAP = 8;

function SparkIcon() {
  return (
    <svg
      className="ais-spark"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#000"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2.5c.6 5 4.5 8.9 9.5 9.5-5 .6-8.9 4.5-9.5 9.5-.6-5-4.5-8.9-9.5-9.5 5-.6 8.9-4.5 9.5-9.5z" />
    </svg>
  );
}

function ArrowIcon({ stroke = "#000" }: { stroke?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * Shared prompt controller: types the chosen example's prompt into the field
 * once the section is on screen, and leaves a prompt the visitor typed alone.
 * It writes `input.value` directly, so typing never re-renders. Nothing here
 * starts a generation.
 */
function useStylistPrompt({
  artboardWidth,
  rootRef,
  fieldRef,
  optionRefs,
  linkRef,
  liveRef,
  useIntersectionVisibility,
  occasion,
  phrase,
  announcement,
}: {
  artboardWidth: number;
  rootRef: React.RefObject<HTMLElement | null>;
  fieldRef: React.RefObject<HTMLInputElement | null>;
  optionRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  linkRef: React.RefObject<SVGLineElement | null>;
  liveRef: React.RefObject<HTMLParagraphElement | null>;
  useIntersectionVisibility: boolean;
  /** The marked button, which the overlay's link line points at. */
  occasion: number;
  /** Prompt of the example on screen. */
  phrase: string;
  /** What a screen reader hears when the example on screen changes. */
  announcement: string;
}) {
  const phraseRef = useRef(phrase);
  const posRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusedRef = useRef(false);
  const editedRef = useRef(false);
  const visibleRef = useRef(useIntersectionVisibility);
  const reducedRef = useRef(false);
  const startedRef = useRef(false);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /** Starts, or resumes, typing after `delay` ms. */
  const type = useCallback(
    (delay: number) => {
      const step = () => {
        const field = fieldRef.current;
        const text = phraseRef.current;
        if (!field || editedRef.current || focusedRef.current || !visibleRef.current || document.hidden) return;
        if (!reducedRef.current && posRef.current >= text.length) return;
        posRef.current = reducedRef.current ? text.length : posRef.current + 1;
        field.value = text.slice(0, posRef.current);
        if (posRef.current < text.length) {
          timerRef.current = setTimeout(step, 48 + (text[posRef.current - 1] === " " ? 30 : 0));
        }
      };
      stop();
      timerRef.current = setTimeout(step, delay);
    },
    [fieldRef, stop],
  );

  const showWhole = useCallback(() => {
    const field = fieldRef.current;
    if (!field || editedRef.current) return;
    field.value = phraseRef.current;
    posRef.current = phraseRef.current.length;
  }, [fieldRef]);

  const clear = useCallback(() => {
    if (!fieldRef.current || editedRef.current) return;
    fieldRef.current.value = "";
    posRef.current = 0;
  }, [fieldRef]);

  const moveLink = useCallback(() => {
    const root = rootRef.current;
    const link = linkRef.current;
    const opt = optionRefs.current[occasion];
    if (!root || !link || !opt) return;
    const stage = root.getBoundingClientRect();
    const k = stage.width / artboardWidth;
    if (!k) return;
    const r = opt.getBoundingClientRect();
    const y = (r.top - stage.top) / k + r.height / k / 2;
    const x = (r.left - stage.left) / k - 14;
    link.setAttribute("x1", String(x));
    link.setAttribute("y1", String(y));
  }, [artboardWidth, linkRef, occasion, optionRefs, rootRef]);

  const setExternalVisible = useCallback(
    (isVisible: boolean) => {
      if (visibleRef.current === isVisible) return;
      visibleRef.current = isVisible;
      if (!isVisible) {
        stop();
        if (fieldRef.current && document.activeElement === fieldRef.current) {
          fieldRef.current.blur();
        }
        return;
      }
      moveLink();
      if (!startedRef.current) {
        startedRef.current = true;
        if (reducedRef.current) showWhole();
        else clear();
        type(350);
      } else {
        type(300);
      }
    },
    [clear, fieldRef, moveLink, showWhole, stop, type],
  );

  const handleFocus = useCallback(() => {
    focusedRef.current = true;
    stop();
  }, [stop]);

  // an emptied field goes back to showing suggestions
  const handleInput = useCallback(() => {
    editedRef.current = !!fieldRef.current?.value.trim();
  }, [fieldRef]);

  const handleBlur = useCallback(() => {
    focusedRef.current = false;
    type(200);
  }, [type]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      stop();
      showWhole();
      if (liveRef.current && fieldRef.current) {
        liveRef.current.textContent = fieldRef.current.value;
      }
    },
    [fieldRef, liveRef, showWhole, stop],
  );

  // A new example is on screen: suggest its prompt.
  useEffect(() => {
    if (phraseRef.current === phrase) return;
    phraseRef.current = phrase;
    stop();
    if (visibleRef.current) {
      if (liveRef.current) liveRef.current.textContent = announcement;
      if (reducedRef.current) showWhole();
      else {
        clear();
        type(250);
      }
    } else {
      // nothing to announce off screen, and the last announcement is now out of date
      if (liveRef.current) liveRef.current.textContent = "";
      showWhole();
      // off screen: type it out on the next visit
      if (!useIntersectionVisibility) startedRef.current = false;
    }
  }, [announcement, clear, liveRef, phrase, showWhole, stop, type, useIntersectionVisibility]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;

    if (mq.matches) showWhole();
    else if (useIntersectionVisibility) {
      clear();
      type(500);
    }

    const onVisibility = () => {
      if (document.hidden) stop();
      else type(300);
    };

    const onReducedChange = () => {
      reducedRef.current = mq.matches;
      stop();
      showWhole();
    };

    document.addEventListener("visibilitychange", onVisibility);
    mq.addEventListener("change", onReducedChange);

    let io: IntersectionObserver | null = null;
    if (useIntersectionVisibility && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? false;
          if (!visibleRef.current) stop();
          else type(300);
        },
        { threshold: 0.1 },
      );
      io.observe(root);
    }

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onReducedChange);
      io?.disconnect();
    };
  }, [clear, rootRef, showWhole, stop, type, useIntersectionVisibility]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    moveLink();
    if (!("ResizeObserver" in window)) return;
    const ro = new ResizeObserver(moveLink);
    ro.observe(root);
    return () => ro.disconnect();
  }, [moveLink, rootRef]);

  return {
    handleFocus,
    handleInput,
    handleBlur,
    handleSubmit,
    setExternalVisible,
    moveLink,
  };
}

/** One garment tag (logo, label, line, arrow, dot) in 1440×900 frame coordinates. */
function renderOverlayTag(tag: StylistTag) {
  const dotX = slotX(tag.dotX);
  const top = slotY(tag.top);
  const isRight = tag.side === "R";
  const line = tag.aisLine ?? OV_TAG_LINE;
  const lineLeft = isRight ? dotX : dotX - line;
  const tagPosStyle = isRight
    ? {
        left: dotX + line + OV_TAG_GAP,
        top,
        transform: "translateY(-50%)",
      }
    : {
        right: OV_STAGE_W - (dotX - line - OV_TAG_GAP),
        top,
        transform: "translateY(-50%)",
      };

  return (
    <div key={tag.item} className={tag.logo ? undefined : "ais-plain"}>
      <div className={`ais-tag ${tag.side}`} style={tagPosStyle}>
        {tag.logo && (
          <span className="ais-tlogo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tag.logo} alt="" decoding="async" fetchPriority="low" />
          </span>
        )}
        <div className="ais-ttext">
          <b>{tag.item}</b>
          {tag.brand && <i>{tag.brand}</i>}
        </div>
      </div>
      <div
        className="ais-tline"
        style={{
          left: lineLeft,
          top,
          width: line,
          transform: "translateY(-50%)",
        }}
      />
      <div
        className={`ais-tarrow ${tag.side}`}
        style={{
          left: isRight ? dotX + 2.5 : dotX - 2.5,
          top,
        }}
      />
      <div className="ais-tdot" style={{ left: dotX, top }} />
    </div>
  );
}

export type AiStylistOverlayHandle = {
  /**
   * Imperatively controls visibility and interactivity of the AI Stylist overlay
   * inside Hero's 1440×900 sticky frame.
   */
  render: (
    overlayOpacity: number,
    interactive: boolean,
    /** Beat 2: garment tags, 0 → 1. Defaults to fully shown. */
    tagsProgress?: number,
    /** Beat 3: prompt bar + occasion list, 0 → 1. Defaults to fully shown. */
    promptProgress?: number,
  ) => void;
};

/**
 * Embedded desktop overlay rendered directly inside Hero's sticky `.frame`
 * as Feature 03 of the continuous scroll experience.
 */
export const AiStylistOverlay = forwardRef<AiStylistOverlayHandle, StylistSelection>(
  function AiStylistOverlay({ avatar, occasion, shown, onChoose }, ref) {
  const rootRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const goRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const learnRef = useRef<HTMLAnchorElement>(null);
  const linkRef = useRef<SVGLineElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const lastKeyRef = useRef("");
  const tagsRef = useRef<HTMLDivElement>(null);
  const guidesRef = useRef<SVGSVGElement>(null);
  const promptRef = useRef<HTMLFormElement>(null);
  const occRef = useRef<HTMLDivElement>(null);

  const examples = AVATAR_LOOKS[avatar].stylist;
  const example = examples[shown];
  const [firstPrompt] = useState(example.prompt);

  const { handleFocus, handleInput, handleBlur, handleSubmit, setExternalVisible, moveLink } =
    useStylistPrompt({
      artboardWidth: 1440,
      rootRef,
      fieldRef,
      optionRefs,
      linkRef,
      liveRef,
      useIntersectionVisibility: false,
      occasion,
      phrase: example.prompt,
      announcement: `${OCCASION_LABELS[shown]}: ${example.prompt} ${example.alt}.`,
    });

  useImperativeHandle(
    ref,
    () => ({
      render(
        overlayOpacity: number,
        interactive: boolean,
        tagsProgress = 1,
        promptProgress = 1,
      ) {
        const root = rootRef.current;
        if (!root) return;

        const op = Math.min(1, Math.max(0, overlayOpacity));
        const tagsT = Math.min(1, Math.max(0, tagsProgress));
        const promptT = Math.min(1, Math.max(0, promptProgress));
        const key = `${op.toFixed(3)}|${interactive ? 1 : 0}|${tagsT.toFixed(3)}|${promptT.toFixed(3)}`;
        if (key === lastKeyRef.current) return;
        lastKeyRef.current = key;

        const canInteract = interactive && op > 0.5;
        // The prompt bar and occasion list only become usable once they show.
        const canUsePrompt = canInteract && promptT > 0.9;
        root.style.opacity = String(op);
        root.style.pointerEvents = canInteract ? "auto" : "none";

        // Beat 2: tags rise in. Beat 3: prompt bar + occasion list + link line.
        const rise = (el: Element | null, t: number, px: number) => {
          if (!el) return;
          const h = el as HTMLElement | SVGElement;
          h.style.opacity = String(t);
          h.style.transform = t >= 1 ? "" : `translateY(${(1 - t) * px}px)`;
          h.style.visibility = t <= 0 ? "hidden" : "";
        };
        rise(tagsRef.current, tagsT, 10);
        rise(guidesRef.current, promptT, 0);
        rise(promptRef.current, promptT, 14);
        rise(occRef.current, promptT, 14);

        if (op > 0.05) {
          moveLink();
        }
        setExternalVisible(canUsePrompt);
      },
    }),
    [moveLink, setExternalVisible],
  );

  return (
    <section
      ref={rootRef}
      className="ais-overlay"
      data-screen-label="AI Stylist"
      aria-labelledby="ais-h-desktop"
    >
      <header className="ais-head">
        <p className="ais-eyebrow">AI STYLIST</p>
        <h2 className="ais-h" id="ais-h-desktop">
          Your Plans. Styled.
        </h2>
        <p className="ais-desc">
          Tell us where you&rsquo;re going and what you like to wear. Our AI
          outfit generator
          <br /> builds a complete look with pieces you can shop.{" "}
          <Link ref={learnRef} className="ais-learn" href="/ai-stylist">
            How AI styling works
          </Link>
        </p>
      </header>

      <svg
        ref={guidesRef}
        className="ais-guides"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line
          ref={linkRef}
          className="ais-link"
          x1="1030"
          y1="646"
          x2="958"
          y2="646"
        />
        <circle className="ais-link-dot" cx="958" cy="646" r="4.5" />
      </svg>

      {/* Compact brand callout tags with smaller arrows for each piece */}
      <div ref={tagsRef} className="ais-tags" aria-hidden="true">
        {/* one tag set per example, swapped together with the figure */}
        {examples.map((ex, i) => (
          <div key={ex.src} className={`ais-tagset${i === shown ? " on" : ""}`}>
            {ex.tags.map(renderOverlayTag)}
          </div>
        ))}
      </div>

      <p className="ais-sr">{example.alt}</p>

      <form ref={promptRef} className="ais-prompt example" onSubmit={handleSubmit}>
        <SparkIcon />
        <label htmlFor="ais-input-desktop">Describe your outfit</label>
        <input
          ref={fieldRef}
          id="ais-input-desktop"
          type="text"
          defaultValue={firstPrompt}
          autoComplete="off"
          spellCheck={false}
          onFocus={handleFocus}
          onInput={handleInput}
          onBlur={handleBlur}
        />
        <button
          ref={goRef}
          className="ais-go"
          type="submit"
          aria-label="Style this"
        >
          <ArrowIcon stroke="#fff" />
        </button>
      </form>

      <div ref={occRef} className="ais-occ">
        <p className="ais-occ-label" id="ais-occ-label-desktop">
          Try an occasion
        </p>
        <div
          className="ais-opts"
          role="group"
          aria-labelledby="ais-occ-label-desktop"
        >
          {OCCASION_LABELS.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              className="ais-opt"
              data-option={i}
              aria-pressed={occasion === i}
              onClick={() => onChoose(i)}
            >
              {label}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="ais-peek"
                src={examples[i].src}
                alt=""
                aria-hidden="true"
                decoding="async"
              />
            </button>
          ))}
        </div>
      </div>

      <Link ref={ctaRef} className="ais-cta" href={CREATE_HREF}>
        Create an Outfit <ArrowIcon />
      </Link>

      <p ref={liveRef} className="ais-sr" aria-live="polite" aria-atomic="true" />
    </section>
  );
  },
);

/**
 * Stacked "AI Stylist" section: Hero's fallback at 1100px and below when the
 * scroll story is off.
 */
export default function AiStylist({ avatar, occasion, shown, onChoose }: StylistSelection) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const linkRef = useRef<SVGLineElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  const example = AVATAR_LOOKS[avatar].stylist[shown];
  const [firstPrompt] = useState(example.prompt);

  const { handleFocus, handleInput, handleBlur, handleSubmit } = useStylistPrompt({
    artboardWidth: 1586,
    rootRef,
    fieldRef,
    optionRefs,
    linkRef,
    liveRef,
    useIntersectionVisibility: true,
    occasion,
    phrase: example.prompt,
    announcement: `${OCCASION_LABELS[shown]}: ${example.prompt} ${example.alt}.`,
  });

  return (
    <section
      className="ais"
      data-screen-label="AI Stylist"
      aria-labelledby="ais-h"
    >
      <div className="ais-stage">
        <div ref={rootRef} className="ais-in" id="ais">
          <header className="ais-head">
            <p className="ais-eyebrow">AI STYLIST</p>
            <h2 className="ais-h" id="ais-h">
              Your Plans. Styled.
            </h2>
            <p className="ais-desc">
              Tell us where you&rsquo;re going and what you like to wear. Our AI
              outfit generator
              <br /> builds a complete look with pieces you can shop.{" "}
              <Link className="ais-learn" href="/ai-stylist">
                How AI styling works
              </Link>
            </p>
          </header>

          <div className="ais-figure">
            <div className="ais-model">
              <StylistFigure avatar={avatar} shown={shown} className="ais-stack" lazy labelled />
            </div>
            <form className="ais-prompt" onSubmit={handleSubmit}>
              <SparkIcon />
              <label htmlFor="ais-input">Describe your outfit</label>
              <input
                ref={fieldRef}
                id="ais-input"
                type="text"
                defaultValue={firstPrompt}
                autoComplete="off"
                spellCheck={false}
                onFocus={handleFocus}
                onInput={handleInput}
                onBlur={handleBlur}
              />
              <button className="ais-go" type="submit" aria-label="Style this">
                <ArrowIcon stroke="#fff" />
              </button>
            </form>
          </div>

          <p className="ais-example">
            <b>{example.prompt}</b>
            {example.tags.map((tag) => tag.item).join(" · ")}
          </p>

          <div className="ais-occ">
            <p className="ais-occ-label" id="ais-occ-label">
              Try an occasion
            </p>
            <div
              className="ais-opts"
              role="group"
              aria-labelledby="ais-occ-label"
            >
              {OCCASION_LABELS.map((label, i) => (
                <button
                  key={label}
                  ref={(el) => {
                    optionRefs.current[i] = el;
                  }}
                  type="button"
                  className="ais-opt"
                  data-option={i}
                  aria-pressed={occasion === i}
                  onClick={() => onChoose(i)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Link className="ais-cta" href={CREATE_HREF}>
            Create an Outfit <ArrowIcon />
          </Link>

          <p ref={liveRef} className="ais-sr" aria-live="polite" aria-atomic="true" />
        </div>
      </div>
    </section>
  );
}
