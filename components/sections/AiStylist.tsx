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
import "./ai-stylist.css";

const CREATE_HREF = "/ai-outfit-generator";

type PieceTag = {
  side: "L" | "R";
  item: string;
  brand: string;
  logo: string;
  /* 1440×900 embedded Hero frame coordinates */
  ovTop: number;
  ovDotX: number;
  /* 1586×992 standalone artboard coordinates */
  stTop: number;
  stDotX: number;
};

const PIECE_TAGS: readonly PieceTag[] = [
  {
    side: "R",
    item: "Ribbed knit",
    brand: "Lululemon",
    logo: "/hero-carousel/paywall_lululemon_logo.png",
    ovTop: 372,
    ovDotX: 762,
    stTop: 422,
    stDotX: 842,
  },
  {
    side: "L",
    item: "Wool coat",
    brand: "Zara",
    logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
    ovTop: 424,
    ovDotX: 646,
    stTop: 482,
    stDotX: 710,
  },
  {
    side: "R",
    item: "Plaid skirt",
    brand: "Mango",
    logo: "/hero-carousel/paywall_mango_logo.png",
    ovTop: 478,
    ovDotX: 752,
    stTop: 544,
    stDotX: 830,
  },
  {
    side: "L",
    item: "Leather boots",
    brand: "H&M",
    logo: "/hero-carousel/paywall_hm_logo.png",
    ovTop: 726,
    ovDotX: 702,
    stTop: 824,
    stDotX: 774,
  },
];

const OV_STAGE_W = 1440;
const OV_TAG_LINE = 34;
const OV_TAG_GAP = 8;

const ST_STAGE_W = 1586;
const ST_TAG_LINE = 38;
const ST_TAG_GAP = 9;

const OCCASIONS = [
  {
    label: "Weekend layers",
    phrase: "Weekend layers for a coffee run",
    peek: "/ai-stylist/peek-weekend.webp",
  },
  {
    label: "Date night",
    phrase: "Date night, with a little edge",
    peek: "/ai-stylist/peek-date.webp",
  },
  {
    label: "Office casual",
    phrase: "Office casual, polished and relaxed",
    peek: "/ai-stylist/peek-office.webp",
  },
] as const;

type Phase = "typing" | "holding" | "deleting";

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

function PausePlayIcon({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect
        className="p1"
        x="6"
        y="5"
        width="4"
        height="14"
        rx="1"
        style={{ display: paused ? "none" : undefined }}
      />
      <rect
        className="p2"
        x="14"
        y="5"
        width="4"
        height="14"
        rx="1"
        style={{ display: paused ? "none" : undefined }}
      />
      <path
        className="pl"
        d="M7 5v14l12-7z"
        style={{ display: paused ? undefined : "none" }}
      />
    </svg>
  );
}

/**
 * Shared typing-loop controller hook.
 * Keeps index, cursor position, phase, and timer in refs and writes `input.value` directly
 * so per-character typing never causes React re-renders.
 */
function useAiStylistLoop({
  artboardWidth,
  rootRef,
  fieldRef,
  optionRefs,
  linkRef,
  liveRef,
  useIntersectionVisibility,
}: {
  artboardWidth: number;
  rootRef: React.RefObject<HTMLElement | null>;
  fieldRef: React.RefObject<HTMLInputElement | null>;
  optionRefs: React.MutableRefObject<(HTMLButtonElement | null)[]>;
  linkRef: React.RefObject<SVGLineElement | null>;
  liveRef: React.RefObject<HTMLParagraphElement | null>;
  useIntersectionVisibility: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPausedState] = useState(false);

  const indexRef = useRef(0);
  const posRef = useRef(0);
  const phaseRef = useRef<Phase>("typing");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pausedRef = useRef(false);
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

  const announce = useCallback(() => {
    const live = liveRef.current;
    if (!live) return;
    const occ = OCCASIONS[indexRef.current];
    live.textContent = `${occ.label}: ${occ.phrase}.`;
  }, [liveRef]);

  const moveLink = useCallback(() => {
    const root = rootRef.current;
    const link = linkRef.current;
    const opt = optionRefs.current[indexRef.current];
    if (!root || !link || !opt) return;
    const stage = root.getBoundingClientRect();
    const k = stage.width / artboardWidth;
    if (!k) return;
    const r = opt.getBoundingClientRect();
    const y = (r.top - stage.top) / k + r.height / k / 2;
    const x = (r.left - stage.left) / k - 14;
    link.setAttribute("x1", String(x));
    link.setAttribute("y1", String(y));
  }, [artboardWidth, linkRef, optionRefs, rootRef]);

  const mark = useCallback(() => {
    setActiveIndex(indexRef.current);
    moveLink();
  }, [moveLink]);

  const setPaused = useCallback((next: boolean) => {
    pausedRef.current = next;
    setPausedState(next);
  }, []);

  const settle = useCallback(() => {
    const field = fieldRef.current;
    const phrase = OCCASIONS[indexRef.current].phrase;
    if (field) field.value = phrase;
    posRef.current = phrase.length;
    phaseRef.current = "holding";
    announce();
  }, [announce, fieldRef]);

  const scheduleRef = useRef<(delay: number) => void>(() => {});

  const tick = useCallback(() => {
    if (pausedRef.current || focusedRef.current || !visibleRef.current) return;
    const field = fieldRef.current;
    if (!field) return;

    const p = OCCASIONS[indexRef.current].phrase;
    if (phaseRef.current === "typing") {
      posRef.current = Math.min(posRef.current + 1, p.length);
      field.value = p.slice(0, posRef.current);
      if (posRef.current === p.length) {
        phaseRef.current = "holding";
        announce();
        scheduleRef.current(1900);
      } else {
        scheduleRef.current(48 + (p[posRef.current - 1] === " " ? 30 : 0));
      }
    } else if (phaseRef.current === "holding") {
      phaseRef.current = "deleting";
      scheduleRef.current(25);
    } else {
      posRef.current = Math.max(0, posRef.current - 1);
      field.value = p.slice(0, posRef.current);
      if (posRef.current === 0) {
        indexRef.current = (indexRef.current + 1) % OCCASIONS.length;
        phaseRef.current = "typing";
        mark();
        scheduleRef.current(350);
      } else {
        scheduleRef.current(22);
      }
    }
  }, [announce, fieldRef, mark]);

  const schedule = useCallback(
    (delay: number) => {
      stop();
      if (
        !pausedRef.current &&
        !focusedRef.current &&
        visibleRef.current &&
        !document.hidden
      ) {
        timerRef.current = setTimeout(tick, delay);
      }
    },
    [stop, tick]
  );

  useEffect(() => {
    scheduleRef.current = schedule;
  }, [schedule]);

  const setExternalVisible = useCallback(
    (isVisible: boolean) => {
      if (visibleRef.current === isVisible) return;
      visibleRef.current = isVisible;
      if (!isVisible) {
        stop();
        if (
          fieldRef.current &&
          document.activeElement === fieldRef.current
        ) {
          fieldRef.current.blur();
        }
      } else {
        moveLink();
        if (!startedRef.current) {
          startedRef.current = true;
          if (pausedRef.current || reducedRef.current) {
            settle();
          } else {
            if (fieldRef.current) fieldRef.current.value = "";
            posRef.current = 0;
            phaseRef.current = "typing";
            schedule(350);
          }
        } else {
          schedule(300);
        }
      }
    },
    [fieldRef, moveLink, schedule, settle, stop]
  );

  const choose = useCallback(
    (i: number) => {
      stop();
      indexRef.current = i;
      posRef.current = 0;
      phaseRef.current = "typing";
      editedRef.current = false;
      if (fieldRef.current) fieldRef.current.value = "";
      mark();
      if (reducedRef.current || pausedRef.current) {
        settle();
      } else {
        schedule(250);
      }
    },
    [fieldRef, mark, schedule, settle, stop]
  );

  const togglePause = useCallback(() => {
    const next = !pausedRef.current;
    setPaused(next);
    if (next) stop();
    else schedule(100);
  }, [schedule, setPaused, stop]);

  const handleFocus = useCallback(() => {
    focusedRef.current = true;
    stop();
  }, [stop]);

  const handleInput = useCallback(() => {
    editedRef.current = true;
  }, []);

  const handleBlur = useCallback(() => {
    focusedRef.current = false;
    if (editedRef.current) setPaused(true);
    else schedule(200);
  }, [schedule, setPaused]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      stop();
      const field = fieldRef.current;
      if (field && !editedRef.current) {
        field.value = OCCASIONS[indexRef.current].phrase;
      }
      setPaused(true);
      if (liveRef.current && field) {
        liveRef.current.textContent = field.value;
      }
    },
    [fieldRef, liveRef, setPaused, stop]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mq.matches;
    setPaused(mq.matches);
    moveLink();

    if (useIntersectionVisibility) {
      startedRef.current = true;
      if (mq.matches) {
        settle();
      } else {
        if (fieldRef.current) fieldRef.current.value = "";
        schedule(500);
      }
    } else if (mq.matches) {
      settle();
    }

    const onVisibility = () => {
      if (document.hidden) stop();
      else schedule(300);
    };

    const onReducedChange = () => {
      reducedRef.current = mq.matches;
      setPaused(mq.matches);
      stop();
      settle();
      if (!mq.matches) schedule(1900);
    };

    document.addEventListener("visibilitychange", onVisibility);
    mq.addEventListener("change", onReducedChange);

    let io: IntersectionObserver | null = null;
    if (useIntersectionVisibility && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0]?.isIntersecting ?? false;
          if (!visibleRef.current) stop();
          else schedule(300);
        },
        { threshold: 0.1 }
      );
      io.observe(root);
    }

    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(moveLink);
      ro.observe(root);
    }

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      mq.removeEventListener("change", onReducedChange);
      io?.disconnect();
      ro?.disconnect();
    };
  }, [
    fieldRef,
    moveLink,
    rootRef,
    schedule,
    setPaused,
    settle,
    stop,
    useIntersectionVisibility,
  ]);

  return {
    activeIndex,
    paused,
    choose,
    togglePause,
    handleFocus,
    handleInput,
    handleBlur,
    handleSubmit,
    setExternalVisible,
    moveLink,
  };
}

export type AiStylistOverlayHandle = {
  /**
   * Imperatively controls visibility and interactivity of the AI Stylist overlay
   * inside Hero's 1440×900 sticky frame.
   */
  render: (overlayOpacity: number, interactive: boolean) => void;
};

/**
 * Embedded desktop overlay rendered directly inside Hero's sticky `.frame`
 * as Feature 03 of the continuous scroll experience.
 */
export const AiStylistOverlay = forwardRef<AiStylistOverlayHandle>(
  function AiStylistOverlay(_, ref) {
    const rootRef = useRef<HTMLElement>(null);
    const fieldRef = useRef<HTMLInputElement>(null);
    const goRef = useRef<HTMLButtonElement>(null);
    const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const pauseRef = useRef<HTMLButtonElement>(null);
    const ctaRef = useRef<HTMLAnchorElement>(null);
    const linkRef = useRef<SVGLineElement>(null);
    const liveRef = useRef<HTMLParagraphElement>(null);
    const lastKeyRef = useRef("");

    const {
      activeIndex,
      paused,
      choose,
      togglePause,
      handleFocus,
      handleInput,
      handleBlur,
      handleSubmit,
      setExternalVisible,
      moveLink,
    } = useAiStylistLoop({
      artboardWidth: 1440,
      rootRef,
      fieldRef,
      optionRefs,
      linkRef,
      liveRef,
      useIntersectionVisibility: false,
    });

    useImperativeHandle(
      ref,
      () => ({
        render(overlayOpacity: number, interactive: boolean) {
          const root = rootRef.current;
          if (!root) return;

          const op = Math.min(1, Math.max(0, overlayOpacity));
          const key = `${op.toFixed(3)}|${interactive ? 1 : 0}`;
          if (key === lastKeyRef.current) return;
          lastKeyRef.current = key;

          const canInteract = interactive && op > 0.5;
          root.style.opacity = String(op);
          root.style.pointerEvents = canInteract ? "auto" : "none";
          root.setAttribute("aria-hidden", op < 0.05 ? "true" : "false");

          const tab = canInteract ? 0 : -1;
          if (fieldRef.current) fieldRef.current.tabIndex = tab;
          if (goRef.current) goRef.current.tabIndex = tab;
          if (pauseRef.current) pauseRef.current.tabIndex = tab;
          if (ctaRef.current) ctaRef.current.tabIndex = tab;
          optionRefs.current.forEach((btn) => {
            if (btn) btn.tabIndex = tab;
          });

          if (op > 0.05) {
            moveLink();
          }
          setExternalVisible(canInteract);
        },
      }),
      [moveLink, setExternalVisible]
    );

    return (
      <section
        ref={rootRef}
        className="ais-overlay"
        data-screen-label="AI Stylist"
        aria-labelledby="ais-h-desktop"
        aria-hidden="true"
      >
        <header className="ais-head">
          <p className="ais-eyebrow">AI STYLIST</p>
          <h2 className="ais-h" id="ais-h-desktop">
            Your plans. Styled.
          </h2>
          <p className="ais-desc">
            Describe your occasion and style. Slidez&rsquo;s AI outfit generator
            brings together
            <br /> pieces from real brands into a complete look.
          </p>
        </header>

        <svg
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
            x2="930"
            y2="646"
          />
          <circle className="ais-link-dot" cx="930" cy="646" r="4.5" />
        </svg>

        {/* Compact brand callout tags with smaller arrows for each piece */}
        <div className="ais-tags" aria-hidden="true">
          {PIECE_TAGS.map((tag) => {
            const isRight = tag.side === "R";
            const lineLeft = isRight ? tag.ovDotX : tag.ovDotX - OV_TAG_LINE;
            const tagPosStyle = isRight
              ? {
                  left: tag.ovDotX + OV_TAG_LINE + OV_TAG_GAP,
                  top: tag.ovTop,
                  transform: "translateY(-50%)",
                }
              : {
                  right:
                    OV_STAGE_W - (tag.ovDotX - OV_TAG_LINE - OV_TAG_GAP),
                  top: tag.ovTop,
                  transform: "translateY(-50%)",
                };

            return (
              <div key={tag.item}>
                <div className={`ais-tag ${tag.side}`} style={tagPosStyle}>
                  <span className="ais-tlogo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tag.logo}
                      alt=""
                      decoding="async"
                      fetchPriority="low"
                    />
                  </span>
                  <div className="ais-ttext">
                    <b>{tag.item}</b>
                    <i>{tag.brand}</i>
                  </div>
                </div>
                <div
                  className="ais-tline"
                  style={{
                    left: lineLeft,
                    top: tag.ovTop,
                    width: OV_TAG_LINE,
                    transform: "translateY(-50%)",
                  }}
                />
                <div
                  className={`ais-tarrow ${tag.side}`}
                  style={{
                    left: isRight ? tag.ovDotX + 2.5 : tag.ovDotX - 2.5,
                    top: tag.ovTop,
                  }}
                />
                <div
                  className="ais-tdot"
                  style={{ left: tag.ovDotX, top: tag.ovTop }}
                />
              </div>
            );
          })}
        </div>

        <form className="ais-prompt" onSubmit={handleSubmit}>
          <SparkIcon />
          <label htmlFor="ais-input-desktop">Describe your outfit</label>
          <input
            ref={fieldRef}
            id="ais-input-desktop"
            type="text"
            defaultValue={OCCASIONS[0].phrase}
            autoComplete="off"
            spellCheck={false}
            tabIndex={-1}
            onFocus={handleFocus}
            onInput={handleInput}
            onBlur={handleBlur}
          />
          <button
            ref={goRef}
            className="ais-go"
            type="submit"
            aria-label="Style this"
            tabIndex={-1}
          >
            <ArrowIcon stroke="#fff" />
          </button>
        </form>

        <div className="ais-occ">
          <p className="ais-occ-label" id="ais-occ-label-desktop">
            Try an occasion
          </p>
          <div
            className="ais-opts"
            role="group"
            aria-labelledby="ais-occ-label-desktop"
          >
            {OCCASIONS.map((occ, i) => (
              <button
                key={occ.label}
                ref={(el) => {
                  optionRefs.current[i] = el;
                }}
                type="button"
                className="ais-opt"
                data-option={i}
                aria-pressed={activeIndex === i}
                tabIndex={-1}
                onClick={() => choose(i)}
              >
                {occ.label}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="ais-peek"
                  src={occ.peek}
                  width={107}
                  height={240}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                />
              </button>
            ))}
          </div>
          <button
            ref={pauseRef}
            type="button"
            className="ais-pause"
            aria-label={
              paused ? "Play typing animation" : "Pause typing animation"
            }
            tabIndex={-1}
            onClick={togglePause}
          >
            <PausePlayIcon paused={paused} />
            <span>{paused ? "Play" : "Pause"}</span>
          </button>
        </div>

        <div className="ais-note">
          <h3>Pieces from real brands</h3>
          <p>Put together into one complete look.</p>
        </div>

        <Link
          ref={ctaRef}
          className="ais-cta"
          href={CREATE_HREF}
          tabIndex={-1}
        >
          Create an outfit <ArrowIcon />
        </Link>

        <p ref={liveRef} className="ais-sr" aria-live="polite" aria-atomic="true">
          {`${OCCASIONS[0].label}: ${OCCASIONS[0].phrase}.`}
        </p>
      </section>
    );
  }
);

/**
 * Standalone responsive "AI Stylist" section.
 * Used in Hero's mobile flow (<= 900px) and also works standalone on desktop.
 */
export default function AiStylist() {
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const linkRef = useRef<SVGLineElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  const {
    activeIndex,
    paused,
    choose,
    togglePause,
    handleFocus,
    handleInput,
    handleBlur,
    handleSubmit,
  } = useAiStylistLoop({
    artboardWidth: 1586,
    rootRef,
    fieldRef,
    optionRefs,
    linkRef,
    liveRef,
    useIntersectionVisibility: true,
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
              Your plans. Styled.
            </h2>
            <p className="ais-desc">
              Describe your occasion and style. Slidez&rsquo;s AI outfit
              generator brings together
              <br /> pieces from real brands into a complete look.
            </p>
          </header>

          <svg
            className="ais-guides"
            viewBox="0 0 1586 992"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <line
              ref={linkRef}
              className="ais-link"
              x1="1146"
              y1="736"
              x2="1035"
              y2="736"
            />
            <circle className="ais-link-dot" cx="1035" cy="736" r="4.5" />
          </svg>

          {/* Compact brand callout tags with smaller arrows for each piece */}
          <div className="ais-tags" aria-hidden="true">
            {PIECE_TAGS.map((tag) => {
              const isRight = tag.side === "R";
              const lineLeft = isRight ? tag.stDotX : tag.stDotX - ST_TAG_LINE;
              const tagPosStyle = isRight
                ? {
                    left: `calc(var(--u) * ${tag.stDotX + ST_TAG_LINE + ST_TAG_GAP})`,
                    top: `calc(var(--u) * ${tag.stTop})`,
                    transform: "translateY(-50%)",
                  }
                : {
                    right: `calc(var(--u) * ${ST_STAGE_W - (tag.stDotX - ST_TAG_LINE - ST_TAG_GAP)})`,
                    top: `calc(var(--u) * ${tag.stTop})`,
                    transform: "translateY(-50%)",
                  };

              return (
                <div key={tag.item}>
                  <div className={`ais-tag ${tag.side}`} style={tagPosStyle}>
                    <span className="ais-tlogo">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tag.logo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <div className="ais-ttext">
                      <b>{tag.item}</b>
                      <i>{tag.brand}</i>
                    </div>
                  </div>
                  <div
                    className="ais-tline"
                    style={{
                      left: `calc(var(--u) * ${lineLeft})`,
                      top: `calc(var(--u) * ${tag.stTop})`,
                      width: `calc(var(--u) * ${ST_TAG_LINE})`,
                      transform: "translateY(-50%)",
                    }}
                  />
                  <div
                    className={`ais-tarrow ${tag.side}`}
                    style={{
                      left: `calc(var(--u) * ${isRight ? tag.stDotX + 2.5 : tag.stDotX - 2.5})`,
                      top: `calc(var(--u) * ${tag.stTop})`,
                    }}
                  />
                  <div
                    className="ais-tdot"
                    style={{
                      left: `calc(var(--u) * ${tag.stDotX})`,
                      top: `calc(var(--u) * ${tag.stTop})`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="ais-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="ais-model"
              src="/ai-stylist/model.webp"
              width={420}
              height={655}
              alt="A woman in a long black coat, black turtleneck, grey plaid mini skirt, sheer tights and black knee boots"
              loading="lazy"
              decoding="async"
            />
            <form className="ais-prompt" onSubmit={handleSubmit}>
              <SparkIcon />
              <label htmlFor="ais-input">Describe your outfit</label>
              <input
                ref={fieldRef}
                id="ais-input"
                type="text"
                defaultValue={OCCASIONS[0].phrase}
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

          <div className="ais-occ">
            <p className="ais-occ-label" id="ais-occ-label">
              Try an occasion
            </p>
            <div
              className="ais-opts"
              role="group"
              aria-labelledby="ais-occ-label"
            >
              {OCCASIONS.map((occ, i) => (
                <button
                  key={occ.label}
                  ref={(el) => {
                    optionRefs.current[i] = el;
                  }}
                  type="button"
                  className="ais-opt"
                  data-option={i}
                  aria-pressed={activeIndex === i}
                  onClick={() => choose(i)}
                >
                  {occ.label}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="ais-peek"
                    src={occ.peek}
                    width={107}
                    height={240}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="ais-pause"
              aria-label={
                paused ? "Play typing animation" : "Pause typing animation"
              }
              onClick={togglePause}
            >
              <PausePlayIcon paused={paused} />
              <span>{paused ? "Play" : "Pause"}</span>
            </button>
          </div>

          <div className="ais-note">
            <h3>Pieces from real brands</h3>
            <p>Put together into one complete look.</p>
          </div>

          <Link className="ais-cta" href={CREATE_HREF}>
            Create an outfit <ArrowIcon />
          </Link>

          <p
            ref={liveRef}
            className="ais-sr"
            aria-live="polite"
            aria-atomic="true"
          >
            {`${OCCASIONS[0].label}: ${OCCASIONS[0].phrase}.`}
          </p>
        </div>
      </div>
    </section>
  );
}
