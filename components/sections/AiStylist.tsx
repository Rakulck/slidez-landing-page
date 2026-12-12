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

type Gender = "w" | "m";

const LOGO = {
  zara: "/hero-carousel/onboarding_ai_stylist_brand.png",
  hm: "/hero-carousel/paywall_hm_logo.png",
  mango: "/hero-carousel/paywall_mango_logo.png",
  lululemon: "/hero-carousel/paywall_lululemon_logo.png",
} as const;

type PieceTag = {
  side: "L" | "R";
  item: string;
  brand: string;
  logo: string;
  /* dot position in the look image's own pixels (all looks share a 723×1287 canvas) */
  x: number;
  y: number;
};

type StylistLook = {
  src: string;
  alt: string;
  peek: string;
  tags: readonly PieceTag[];
};

const LOOK_W = 723;
const LOOK_H = 1287;

/* Figure slot in the 1440×900 embedded Hero frame (same box as Hero's .stage) */
const OV_BOX = { left: 510, top: 174, width: 420, height: 650 };
/* Figure slot in the 1586×992 standalone artboard (matches .ais-model) */
const ST_BOX = { left: 585, top: 250, width: 420, height: 655 };

/** Maps an image-space point to artboard space for an object-fit: contain, bottom-centered image. */
function toBox(box: typeof OV_BOX, x: number, y: number) {
  const k = Math.min(box.width / LOOK_W, box.height / LOOK_H);
  const offX = box.left + (box.width - LOOK_W * k) / 2;
  const offY = box.top + (box.height - LOOK_H * k);
  return {
    x: Math.round((offX + x * k) * 10) / 10,
    y: Math.round((offY + y * k) * 10) / 10,
  };
}

const OV_STAGE_W = 1440;
const OV_TAG_LINE = 34;
const OV_TAG_GAP = 8;

const ST_STAGE_W = 1586;
const ST_TAG_LINE = 38;
const ST_TAG_GAP = 9;

const OCCASIONS: readonly {
  label: string;
  phrase: string;
  looks: Record<Gender, StylistLook>;
}[] = [
  {
    label: "Weekend layers",
    phrase: "Weekend layers for a coffee run",
    looks: {
      w: {
        src: "/hero-carousel/paywall_hm_model.webp",
        alt: "A woman in a light-wash denim jacket over a yellow bandeau top, relaxed jeans and white sneakers",
        peek: "/ai-stylist/peek-w-weekend.webp",
        tags: [
          {
            side: "L",
            item: "Denim jacket",
            brand: "H&M",
            logo: LOGO.hm,
            x: 207,
            y: 477,
          },
          {
            side: "R",
            item: "Bandeau top",
            brand: "Lululemon",
            logo: LOGO.lululemon,
            x: 420,
            y: 430,
          },
          {
            side: "R",
            item: "Relaxed jeans",
            brand: "Zara",
            logo: LOGO.zara,
            x: 449,
            y: 725,
          },
          {
            side: "L",
            item: "Shoulder bag",
            brand: "Mango",
            logo: LOGO.mango,
            x: 191,
            y: 834,
          },
        ],
      },
      m: {
        src: "/hero-carousel/paywall_men4_model.webp",
        alt: "A man in a navy quarter-zip over a white tee, cream pleated trousers, white sneakers and a canvas tote",
        peek: "/ai-stylist/peek-m-weekend.webp",
        tags: [
          {
            side: "L",
            item: "Quarter-zip",
            brand: "Lululemon",
            logo: LOGO.lululemon,
            x: 203,
            y: 477,
          },
          {
            side: "R",
            item: "Canvas tote",
            brand: "H&M",
            logo: LOGO.hm,
            x: 535,
            y: 580,
          },
          {
            side: "R",
            item: "Pleated trousers",
            brand: "Zara",
            logo: LOGO.zara,
            x: 452,
            y: 760,
          },
        ],
      },
    },
  },
  {
    label: "Date night",
    phrase: "Casual date night with a brown leather jacket and straight-leg jeans",
    looks: {
      w: {
        src: "/hero-carousel/look_w_date_night.webp",
        alt: "A woman in a gold chainmail cami, black high-rise flare jeans and a black leather shoulder bag",
        peek: "/ai-stylist/peek-w-date.webp",
        tags: [
          {
            side: "L",
            item: "Chainmail cami",
            brand: "Mango",
            logo: LOGO.mango,
            x: 282,
            y: 380,
          },
          {
            side: "R",
            item: "Flare jeans",
            brand: "Zara",
            logo: LOGO.zara,
            x: 488,
            y: 820,
          },
          {
            side: "L",
            item: "Shoulder bag",
            brand: "H&M",
            logo: LOGO.hm,
            x: 165,
            y: 800,
          },
        ],
      },
      m: {
        src: "/hero-carousel/paywall_men3_model.webp",
        alt: "A man in a brown leather jacket, black turtleneck, black tailored trousers and Chelsea boots",
        peek: "/ai-stylist/peek-m-date.webp",
        tags: [
          {
            side: "L",
            item: "Leather jacket",
            brand: "Mango",
            logo: LOGO.mango,
            x: 200,
            y: 470,
          },
          {
            side: "R",
            item: "Turtleneck",
            brand: "Zara",
            logo: LOGO.zara,
            x: 378,
            y: 330,
          },
          {
            side: "R",
            item: "Tailored trousers",
            brand: "H&M",
            logo: LOGO.hm,
            x: 462,
            y: 760,
          },
        ],
      },
    },
  },
  {
    label: "Office casual",
    phrase: "Office casual, polished and relaxed",
    looks: {
      w: {
        src: "/hero-carousel/look_w_office_casual.webp",
        alt: "A woman in a blue striped shirt, black pleated wide-leg trousers, black pumps and a quilted bag",
        peek: "/ai-stylist/peek-w-office.webp",
        tags: [
          {
            side: "L",
            item: "Striped shirt",
            brand: "Zara",
            logo: LOGO.zara,
            x: 240,
            y: 450,
          },
          {
            side: "R",
            item: "Pleated trousers",
            brand: "Mango",
            logo: LOGO.mango,
            x: 505,
            y: 760,
          },
          {
            side: "L",
            item: "Quilted bag",
            brand: "H&M",
            logo: LOGO.hm,
            x: 175,
            y: 745,
          },
        ],
      },
      m: {
        src: "/hero-carousel/look_m_brunch.webp",
        alt: "A man in an open blue striped shirt over a white tee, white tailored trousers and white sneakers",
        peek: "/ai-stylist/peek-m-office.webp",
        tags: [
          {
            side: "L",
            item: "Striped shirt",
            brand: "Zara",
            logo: LOGO.zara,
            x: 240,
            y: 460,
          },
          {
            side: "R",
            item: "White tee",
            brand: "Lululemon",
            logo: LOGO.lululemon,
            x: 338,
            y: 380,
          },
          {
            side: "R",
            item: "Tailored trousers",
            brand: "H&M",
            logo: LOGO.hm,
            x: 455,
            y: 760,
          },
        ],
      },
    },
  },
];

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
    [stop, tick],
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
        if (fieldRef.current && document.activeElement === fieldRef.current) {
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
    [fieldRef, moveLink, schedule, settle, stop],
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
    [fieldRef, mark, schedule, settle, stop],
  );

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
    [fieldRef, liveRef, setPaused, stop],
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
        { threshold: 0.1 },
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
    choose,
    handleFocus,
    handleInput,
    handleBlur,
    handleSubmit,
    setExternalVisible,
    moveLink,
  };
}

/** A garment tag placed directly in 1440×900 frame coordinates. */
export type AiStylistFixedTag = {
  side: "L" | "R";
  top: number;
  dotX: number;
  item: string;
  brand: string;
  logo: string;
  /** Line length here, when the default would put the label over the figure. */
  aisLine?: number;
};

/** One garment tag (logo, label, line, arrow, dot) in 1440×900 frame coordinates. */
function renderOverlayTag(
  tag: {
    side: "L" | "R";
    item: string;
    brand: string;
    logo: string;
    aisLine?: number;
  },
  dotX: number,
  top: number,
) {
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
    <div key={tag.item}>
      <div className={`ais-tag ${tag.side}`} style={tagPosStyle}>
        <span className="ais-tlogo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tag.logo} alt="" decoding="async" fetchPriority="low" />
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
export const AiStylistOverlay = forwardRef<
  AiStylistOverlayHandle,
  {
    gender?: Gender;
    /**
     * When set, the overlay keeps the character already on Hero's stage and
     * shows these tags for it, instead of its own per-occasion looks.
     */
    fixedTags?: readonly AiStylistFixedTag[];
  }
>(function AiStylistOverlay({ gender = "w", fixedTags }, ref) {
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

  const {
    activeIndex,
    choose,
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
        root.setAttribute("aria-hidden", op < 0.05 ? "true" : "false");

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

        if (ctaRef.current) ctaRef.current.tabIndex = canInteract ? 0 : -1;
        if (learnRef.current) learnRef.current.tabIndex = canInteract ? 0 : -1;
        const tab = canUsePrompt ? 0 : -1;
        if (fieldRef.current) fieldRef.current.tabIndex = tab;
        if (goRef.current) goRef.current.tabIndex = tab;
        optionRefs.current.forEach((btn) => {
          if (btn) btn.tabIndex = tab;
        });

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
      aria-hidden="true"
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
          <Link ref={learnRef} className="ais-learn" href="/ai-stylist" tabIndex={-1}>
            How AI styling works
          </Link>
        </p>
      </header>

      {/* Per-occasion look in Hero's centered stage slot */}
      {!fixedTags && (
        <div className="ais-figs" aria-hidden="true">
          {(["w", "m"] as const).map((g) =>
            OCCASIONS.map((occ, oi) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`${g}-${oi}`}
                className={`ais-look${
                  g === gender && oi === activeIndex ? " on" : ""
                }`}
                src={occ.looks[g].src}
                alt=""
                decoding="async"
                fetchPriority="low"
              />
            )),
          )}
        </div>
      )}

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
          x2="930"
          y2="646"
        />
        <circle className="ais-link-dot" cx="930" cy="646" r="4.5" />
      </svg>

      {/* Compact brand callout tags with smaller arrows for each piece */}
      <div ref={tagsRef} className="ais-tags" aria-hidden="true">
        {fixedTags ? (
          <div className="ais-tagset on">
            {fixedTags.map((tag) => renderOverlayTag(tag, tag.dotX, tag.top))}
          </div>
        ) : (
          (["w", "m"] as const).map((g) =>
            OCCASIONS.map((occ, oi) => (
              <div
                key={`${g}-${oi}`}
                className={`ais-tagset${
                  g === gender && oi === activeIndex ? " on" : ""
                }`}
              >
                {occ.looks[g].tags.map((tag) => {
                  const { x, y } = toBox(OV_BOX, tag.x, tag.y);
                  return renderOverlayTag(tag, x, y);
                })}
              </div>
            )),
          )
        )}
      </div>

      <form ref={promptRef} className="ais-prompt" onSubmit={handleSubmit}>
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

      <div ref={occRef} className="ais-occ">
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
                src={occ.looks[gender].peek}
                alt=""
                aria-hidden="true"
                decoding="async"
              />
            </button>
          ))}
        </div>
      </div>


      <Link ref={ctaRef} className="ais-cta" href={CREATE_HREF} tabIndex={-1}>
        Create an Outfit <ArrowIcon />
      </Link>

      <p ref={liveRef} className="ais-sr" aria-live="polite" aria-atomic="true">
        {`${OCCASIONS[0].label}: ${OCCASIONS[0].phrase}.`}
      </p>
    </section>
  );
});

/**
 * Standalone responsive "AI Stylist" section.
 * Used in Hero's mobile flow (<= 900px) and also works standalone on desktop.
 */
export default function AiStylist({
  gender = "w",
  figure,
}: {
  gender?: Gender;
  figure?: { src: string; alt: string };
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const linkRef = useRef<SVGLineElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  const {
    activeIndex,
    choose,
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
            {(["w", "m"] as const).map((g) =>
              OCCASIONS.map((occ, oi) => (
                <div
                  key={`${g}-${oi}`}
                  className={`ais-tagset${
                    g === gender && oi === activeIndex ? " on" : ""
                  }`}
                >
                  {occ.looks[g].tags.map((tag) => {
                    const isRight = tag.side === "R";
                    const { x: dotX, y: top } = toBox(ST_BOX, tag.x, tag.y);
                    const lineLeft = isRight ? dotX : dotX - ST_TAG_LINE;
                    const tagPosStyle = isRight
                      ? {
                          left: `calc(var(--u) * ${dotX + ST_TAG_LINE + ST_TAG_GAP})`,
                          top: `calc(var(--u) * ${top})`,
                          transform: "translateY(-50%)",
                        }
                      : {
                          right: `calc(var(--u) * ${ST_STAGE_W - (dotX - ST_TAG_LINE - ST_TAG_GAP)})`,
                          top: `calc(var(--u) * ${top})`,
                          transform: "translateY(-50%)",
                        };

                    return (
                      <div key={tag.item}>
                        <div
                          className={`ais-tag ${tag.side}`}
                          style={tagPosStyle}
                        >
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
                            top: `calc(var(--u) * ${top})`,
                            width: `calc(var(--u) * ${ST_TAG_LINE})`,
                            transform: "translateY(-50%)",
                          }}
                        />
                        <div
                          className={`ais-tarrow ${tag.side}`}
                          style={{
                            left: `calc(var(--u) * ${isRight ? dotX + 2.5 : dotX - 2.5})`,
                            top: `calc(var(--u) * ${top})`,
                          }}
                        />
                        <div
                          className="ais-tdot"
                          style={{
                            left: `calc(var(--u) * ${dotX})`,
                            top: `calc(var(--u) * ${top})`,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              )),
            )}
          </div>

          <div className="ais-figure">
            <div className="ais-model">
              {(figure ? OCCASIONS.slice(0, 1) : OCCASIONS).map((occ, oi) => {
                const look = occ.looks[gender];
                const isOn = figure ? true : oi === activeIndex;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`${gender}-${oi}`}
                    className={`ais-look${isOn ? " on" : ""}`}
                    src={figure?.src ?? look.src}
                    alt={isOn ? (figure?.alt ?? look.alt) : ""}
                    aria-hidden={!isOn}
                    loading="lazy"
                    decoding="async"
                  />
                );
              })}
            </div>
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
                    src={occ.looks[gender].peek}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </div>
          </div>


          <Link className="ais-cta" href={CREATE_HREF}>
            Create an Outfit <ArrowIcon />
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

export { OCCASIONS };
