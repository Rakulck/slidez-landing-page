"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import Link from "next/link";
import "./how-we-style.css";
import { slotX, slotY } from "./outfit-image";

const SWATCHES = ["#10100f", "#595858", "#9a8d84"] as const;
const EXPLORE_HREF = "/ai-stylist";

type Pt = readonly [number, number];
type Span = readonly [number, number];
type Piece = { src: string; alt: string };

/**
 * Per-look content for the embedded overlay, in Hero's 1440×900 frame space.
 * Keys are `${gender}-${lookKey}` as selected in Hero.
 */
type HwsLook = {
  swatches: readonly [string, string, string];
  colorDot: Pt;
  /* proportion brackets: vertical stroke x, tick end x, and two y spans */
  fitX: readonly [number, number];
  fits: readonly [Span, Span];
  layerFrom: Pt;
  layerDot: Pt;
  /* "flat": the coat/knit garment flats; "chip": two round piece close-ups;
     "outfit": one full flat-lay of the whole look */
  pieceKind: "flat" | "chip" | "outfit";
  pieces: readonly Piece[];
  /* overrides the shared layering heading for this look only */
  layerTitle?: string;
};

/** Homepage copy for the three notes, the same for every look. */
const HWS_COPY = {
  color: "Pair tones that work together and let one color stand out.",
  fit: "Balance the lengths and shapes of pieces, like a cropped jacket with wide-leg trousers.",
  layerTitle: "Layering",
  layer: "Combine pieces that sit well together, like a simple tee under a structured coat.",
} as const;

const CHIP_FROM: Pt = [924, 378];
const outfit = (id: string, alt: string): Piece => ({
  src: `/how-we-style/outfits/${id}.webp`,
  alt,
});
const chip = (id: string, alt: string): Piece => ({
  src: `/how-we-style/chips/${id}.webp`,
  alt,
});

const OFFICE_LOOK: HwsLook = {
  swatches: SWATCHES,
  colorDot: [690, 478],
  fitX: [563, 585],
  fits: [
    [538, 624],
    [633, 748],
  ],
  layerFrom: [915, 417],
  layerDot: [773, 350],
  pieceKind: "flat",
  pieces: [
    { src: "/how-we-style/coat.webp", alt: "Black wool coat" },
    { src: "/how-we-style/knit.webp", alt: "Black ribbed turtleneck" },
  ],
};

const HWS_LOOKS: Record<string, HwsLook> = {
  "w-office": OFFICE_LOOK,
  "w-errands": {
    swatches: ["#4a2427", "#e9e1d8", "#1a1d27"],
    colorDot: [665, 400],
    fitX: [505, 600],
    fits: [
      [305, 440],
      [448, 780],
    ],
    layerFrom: CHIP_FROM,
    layerDot: [713, 372],
    pieceKind: "chip",
    pieces: [
      chip("w-errands-a", "Burgundy leather bomber, close up"),
      chip("w-errands-b", "Cream ribbed knit top, close up"),
    ],
  },
  "w-weekend": {
    layerTitle: "Combination",
    swatches: ["#b98a85", "#d6bcb4", "#8e5c55"],
    colorDot: [685, 470],
    fitX: [505, 600],
    fits: [
      [305, 405],
      [412, 790],
    ],
    layerFrom: CHIP_FROM,
    layerDot: [762, 372],
    pieceKind: "chip",
    pieces: [
      chip("w-weekend-a", "Rose sequin top, close up"),
      chip("w-weekend-b", "Champagne satin skirt, close up"),
    ],
  },
  "m-errands": {
    swatches: ["#bfae9b", "#e2dbd3", "#f3f2f4"],
    colorDot: [652, 395],
    fitX: [505, 600],
    fits: [
      [275, 520],
      [526, 785],
    ],
    layerFrom: CHIP_FROM,
    layerDot: [720, 345],
    pieceKind: "outfit",
    pieces: [
      outfit("m-errands", "Beige puffer jacket, cream knit, cream trousers and white sneakers"),
    ],
  },
  "m-office": {
    swatches: ["#121315", "#ddd5cf", "#9a8f88"],
    colorDot: [660, 400],
    fitX: [505, 600],
    fits: [
      [290, 508],
      [514, 790],
    ],
    layerFrom: CHIP_FROM,
    layerDot: [726, 370],
    pieceKind: "outfit",
    pieces: [
      outfit("m-office", "Black bomber jacket, cream rib knit, grey pleated trousers, sunglasses and white sneakers"),
    ],
  },
  "m-weekend": {
    swatches: ["#161616", "#ecebf0", "#8597ad"],
    colorDot: [665, 400],
    fitX: [505, 600],
    fits: [
      [285, 490],
      [496, 775],
    ],
    layerFrom: CHIP_FROM,
    layerDot: [708, 390],
    pieceKind: "outfit",
    pieces: [
      outfit("m-weekend", "Black leather jacket, white tee, light-wash jeans, sunglasses, watch and white sneakers"),
    ],
  },
};

const bracket = ([x, end]: readonly [number, number], [a, b]: Span) =>
  `M${end} ${a}H${x}V${b}H${end}`;

/** `bracket`, moved onto the desktop overlay's trimmed figure. */
const slotBracket = ([x, end]: readonly [number, number], [a, b]: Span) =>
  bracket([slotX(x), slotX(end)], [slotY(a), slotY(b)]);

type RevealKind = "fade" | "draw" | "show" | "rise" | "left" | "right";
type TimelineEntry = readonly [
  HTMLElement | SVGElement | null,
  RevealKind,
  number,
  number,
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function applyReveal(
  el: HTMLElement | SVGElement | null,
  how: RevealKind,
  t: number
) {
  if (!el) return;
  if (how === "draw") {
    el.style.strokeDashoffset = String(1 - t);
    return;
  }
  el.style.opacity = String(t);
  el.style.transform =
    how === "fade"
      ? `translateY(${(1 - t) * 4}px)`
      : how === "rise"
        ? `translateY(${(1 - t) * 6}px)`
        : how === "left"
          ? `translateX(${(1 - t) * 5}px)`
          : how === "right"
            ? `translateX(${(t - 1) * 5}px)`
            : "";
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#000"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export type HowWeStyleOverlayHandle = {
  /**
   * Imperatively drives the "How we style" scroll reveal inside Hero's 1440×900 sticky frame.
   * When `showFallbackModel` is true (user switched Hero away from the default office coat look),
   * crossfades the matching high-res coat character aligned 1:1 with Hero's `.stage`.
   */
  render: (
    progress: number,
    overlayOpacity: number,
    interactive: boolean,
    showFallbackModel: boolean
  ) => void;
};

/**
 * Embedded desktop overlay rendered directly inside Hero's sticky `.frame`
 * as Feature 01 of the continuous scroll experience.
 */
export const HowWeStyleOverlay = forwardRef<
  HowWeStyleOverlayHandle,
  { lookId?: string }
>(
  function HowWeStyleOverlay({ lookId = "w-office" }, ref) {
    const look = HWS_LOOKS[lookId] ?? OFFICE_LOOK;
    const rootRef = useRef<HTMLElement>(null);
    const fallbackModelRef = useRef<HTMLImageElement>(null);
    const swRefs = useRef<(HTMLElement | null)[]>([]);
    const drawRefs = useRef<(SVGGeometryElement | null)[]>([]);
    const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
    const n1HRef = useRef<HTMLHeadingElement>(null);
    const n1PRef = useRef<HTMLParagraphElement>(null);
    const n2HRef = useRef<HTMLHeadingElement>(null);
    const n2PRef = useRef<HTMLParagraphElement>(null);
    const n3HRef = useRef<HTMLHeadingElement>(null);
    const n3PRef = useRef<HTMLParagraphElement>(null);
    const coatRef = useRef<HTMLImageElement>(null);
    const knitRef = useRef<HTMLImageElement>(null);
    const ctaRef = useRef<HTMLAnchorElement>(null);

    const reduceRef = useRef(false);
    const lastKeyRef = useRef("");

    useEffect(() => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      reduceRef.current = mq.matches;
      const onChange = (e: MediaQueryListEvent) => {
        reduceRef.current = e.matches;
        lastKeyRef.current = "";
      };
      mq.addEventListener("change", onChange);

      drawRefs.current.forEach((d) => {
        if (d) d.style.strokeDasharray = "1";
      });

      [coatRef.current, knitRef.current, fallbackModelRef.current].forEach(
        (img) => {
          if (img && typeof img.decode === "function") {
            img.decode().catch(() => {});
          }
        }
      );

      return () => {
        mq.removeEventListener("change", onChange);
      };
    }, []);

    // New look content: re-apply the reveal state on the next render() call.
    useEffect(() => {
      lastKeyRef.current = "";
    }, [lookId]);

    useImperativeHandle(ref, () => ({
      render(
        progress: number,
        overlayOpacity: number,
        interactive: boolean,
        showFallbackModel: boolean
      ) {
        const root = rootRef.current;
        const cta = ctaRef.current;
        if (!root || !cta) return;

        const p = clamp(progress);
        const op = clamp(overlayOpacity);
        const key = `${p.toFixed(4)}|${op.toFixed(3)}|${interactive ? 1 : 0}|${showFallbackModel ? 1 : 0}`;
        if (key === lastKeyRef.current) return;
        lastKeyRef.current = key;

        root.style.opacity = String(op);
        root.style.pointerEvents = interactive && op > 0.5 ? "auto" : "none";

        const canClick = interactive && op > 0.5;
        cta.style.pointerEvents = canClick ? "auto" : "none";

        if (fallbackModelRef.current) {
          fallbackModelRef.current.style.opacity = showFallbackModel
            ? "1"
            : "0";
        }

        if (op <= 0.001) return;

        const reduce = reduceRef.current;
        const timeline: TimelineEntry[] = [
          [swRefs.current[0] ?? null, "fade", 0.02, 0.1],
          [swRefs.current[1] ?? null, "fade", 0.05, 0.13],
          [swRefs.current[2] ?? null, "fade", 0.08, 0.16],
          [drawRefs.current[0] ?? null, "draw", 0.1, 0.22],
          [dotRefs.current[0] ?? null, "show", 0.21, 0.24],
          [n1HRef.current, "rise", 0.14, 0.22],
          [n1PRef.current, "rise", 0.17, 0.25],
          [drawRefs.current[1] ?? null, "draw", 0.33, 0.43],
          [drawRefs.current[2] ?? null, "draw", 0.39, 0.5],
          [n2HRef.current, "rise", 0.42, 0.5],
          [n2PRef.current, "rise", 0.45, 0.53],
          [coatRef.current, "left", 0.62, 0.74],
          [knitRef.current, "right", 0.64, 0.76],
          [drawRefs.current[3] ?? null, "draw", 0.72, 0.84],
          [dotRefs.current[1] ?? null, "show", 0.83, 0.86],
          [n3HRef.current, "rise", 0.78, 0.86],
          [n3PRef.current, "rise", 0.81, 0.89],
        ];

        for (const [el, how, a, b] of timeline) {
          const t = reduce ? 1 : easeOut(clamp((p - a) / (b - a)));
          applyReveal(el, how, t);
        }
      },
    }));

    return (
      <section
        ref={rootRef}
        className="hws-overlay"
        data-screen-label="How we style"
        aria-labelledby="hws-h-desktop"
      >
        <header className="hws-head">
          <p className="hws-eyebrow">HOW WE STYLE</p>
          <h2 className="hws-h" id="hws-h-desktop">
            Every Piece. Considered.
          </h2>
          <p className="hws-desc">
            Slidez styles the whole outfit, from how the colors pair
            <br /> to how the layers sit together.
          </p>
        </header>

        {/* Aligned 1:1 with Hero .stage — only shown if user switched Hero away from the coat look */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={fallbackModelRef}
          className="hws-ov-model"
          src="/hero-carousel/onboarding_ai_stylist_model_hero.webp"
          width={840}
          height={1300}
          alt=""
          aria-hidden="true"
          decoding="async"
        />

        <svg
          className="hws-guides"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            ref={(el) => {
              drawRefs.current[0] = el;
            }}
            className="hws-draw"
            pathLength={1}
            x1="536"
            y1="424"
            x2={slotX(look.colorDot[0])}
            y2={slotY(look.colorDot[1])}
          />
          <path
            ref={(el) => {
              drawRefs.current[1] = el;
            }}
            className="hws-draw"
            pathLength={1}
            d={slotBracket(look.fitX, look.fits[0])}
          />
          <path
            ref={(el) => {
              drawRefs.current[2] = el;
            }}
            className="hws-draw"
            pathLength={1}
            d={slotBracket(look.fitX, look.fits[1])}
          />
          <line
            ref={(el) => {
              drawRefs.current[3] = el;
            }}
            className="hws-draw"
            pathLength={1}
            x1={look.layerFrom[0]}
            y1={look.layerFrom[1]}
            x2={slotX(look.layerDot[0])}
            y2={slotY(look.layerDot[1])}
          />
        </svg>

        <div className="hws-flats" aria-hidden="false">
          {look.pieceKind === "outfit" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={coatRef}
              className="hws-outfit"
              src={look.pieces[0].src}
              alt={look.pieces[0].alt}
              decoding="async"
            />
          ) : (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={coatRef}
                className={
                  look.pieceKind === "flat" ? "hws-coat" : "hws-chip hws-chip-a"
                }
                src={look.pieces[0].src}
                width={look.pieceKind === "flat" ? 166 : 320}
                height={look.pieceKind === "flat" ? 304 : 320}
                alt={look.pieces[0].alt}
                decoding="async"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={knitRef}
                className={
                  look.pieceKind === "flat" ? "hws-knit" : "hws-chip hws-chip-b"
                }
                src={look.pieces[1].src}
                width={look.pieceKind === "flat" ? 172 : 320}
                height={look.pieceKind === "flat" ? 214 : 320}
                alt={look.pieces[1].alt}
                decoding="async"
              />
            </>
          )}
        </div>

        <svg
          className="hws-guides"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle
            ref={(el) => {
              dotRefs.current[0] = el;
            }}
            className="hws-dot"
            cx={slotX(look.colorDot[0])}
            cy={slotY(look.colorDot[1])}
            r="4.5"
          />
          <circle
            ref={(el) => {
              dotRefs.current[1] = el;
            }}
            className="hws-dot"
            cx={slotX(look.layerDot[0])}
            cy={slotY(look.layerDot[1])}
            r="4.5"
          />
        </svg>

        <div className="hws-sw" aria-hidden="true">
          {look.swatches.map((hex, i) => (
            <i
              key={i}
              ref={(el) => {
                swRefs.current[i] = el;
              }}
              style={{ background: hex }}
            />
          ))}
        </div>

        <div className="hws-note hws-n1">
          <h3 ref={n1HRef}>Color matching</h3>
          <p ref={n1PRef}>{HWS_COPY.color}</p>
        </div>
        <div className="hws-note hws-n2">
          <h3 ref={n2HRef}>Balanced proportions</h3>
          <p ref={n2PRef}>{HWS_COPY.fit}</p>
        </div>
        <div className="hws-note hws-n3">
          <h3 ref={n3HRef}>{look.layerTitle ?? HWS_COPY.layerTitle}</h3>
          <p ref={n3PRef}>{HWS_COPY.layer}</p>
        </div>

        <Link
          ref={ctaRef}
          className="hws-cta"
          href={EXPLORE_HREF}
        >
          Explore AI styling <ArrowIcon />
        </Link>
      </section>
    );
  }
);

/**
 * Standalone responsive "How we style" section.
 * Used in Hero's mobile flow (<= 900px) and also works standalone on desktop.
 */
export default function HowWeStyle({
  figure,
  lookId = "w-office",
}: {
  figure?: { src: string; alt: string };
  /** Whose swatches and layering pieces go with `figure`. */
  lookId?: string;
}) {
  const look = HWS_LOOKS[lookId] ?? OFFICE_LOOK;
  const secRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const swRefs = useRef<(HTMLElement | null)[]>([]);
  const drawRefs = useRef<(SVGGeometryElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const n1HRef = useRef<HTMLHeadingElement>(null);
  const n1PRef = useRef<HTMLParagraphElement>(null);
  const n2HRef = useRef<HTMLHeadingElement>(null);
  const n2PRef = useRef<HTMLParagraphElement>(null);
  const n3HRef = useRef<HTMLHeadingElement>(null);
  const n3PRef = useRef<HTMLParagraphElement>(null);
  const coatRef = useRef<HTMLImageElement>(null);
  const knitRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    const scroller = scrollerRef.current;
    if (!sec || !scroller) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    const phone = window.matchMedia("(max-width: 1100px)");
    sec.classList.add("hws-scrolly");

    drawRefs.current.forEach((d) => {
      if (d) d.style.strokeDasharray = "1";
    });

    const timeline: TimelineEntry[] = [
      [swRefs.current[0] ?? null, "fade", 0.02, 0.1],
      [swRefs.current[1] ?? null, "fade", 0.05, 0.13],
      [swRefs.current[2] ?? null, "fade", 0.08, 0.16],
      [drawRefs.current[0] ?? null, "draw", 0.1, 0.22],
      [dotRefs.current[0] ?? null, "show", 0.21, 0.24],
      [n1HRef.current, "rise", 0.14, 0.22],
      [n1PRef.current, "rise", 0.17, 0.25],
      [drawRefs.current[1] ?? null, "draw", 0.33, 0.43],
      [drawRefs.current[2] ?? null, "draw", 0.39, 0.5],
      [n2HRef.current, "rise", 0.42, 0.5],
      [n2PRef.current, "rise", 0.45, 0.53],
      [coatRef.current, "left", 0.62, 0.74],
      [knitRef.current, "right", 0.64, 0.76],
      [drawRefs.current[3] ?? null, "draw", 0.72, 0.84],
      [dotRefs.current[1] ?? null, "show", 0.83, 0.86],
      [n3HRef.current, "rise", 0.78, 0.86],
      [n3PRef.current, "rise", 0.81, 0.89],
    ];

    let queued = false;
    let rafId = 0;

    const render = () => {
      queued = false;
      // Hidden copy (the pinned story/overlay is showing instead): nothing to animate, and
      // measuring it would force a reflow on every scroll frame.
      if (!sec.offsetParent) return;
      if (phone.matches) {
        const vh = window.innerHeight;
        for (const [el, how] of timeline) {
          if (!el) continue;
          const r = el.getBoundingClientRect();
          applyReveal(el, how, easeOut(clamp((vh * 0.92 - r.top) / (vh * 0.22))));
        }
        return;
      }
      const denom = Math.max(1, scroller.offsetHeight - window.innerHeight);
      const r = scroller.getBoundingClientRect();
      const p = clamp(-r.top / denom);
      for (const [el, how, a, b] of timeline) {
        applyReveal(el, how, easeOut(clamp((p - a) / (b - a))));
      }
    };

    const ask = () => {
      if (!queued) {
        queued = true;
        rafId = requestAnimationFrame(render);
      }
    };

    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask, { passive: true });
    phone.addEventListener("change", ask);
    render();

    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      phone.removeEventListener("change", ask);
      if (rafId) cancelAnimationFrame(rafId);
      sec.classList.remove("hws-scrolly");
    };
  }, []);

  return (
    <section
      ref={secRef}
      className="hws"
      data-screen-label="How we style"
      aria-labelledby="hws-h"
    >
      <div ref={scrollerRef} className="hws-scroll">
        <div className="hws-pin">
          <div className="hws-stage">
            <div className="hws-in">
              <header className="hws-head">
                <p className="hws-eyebrow">HOW WE STYLE</p>
                <h2 className="hws-h" id="hws-h">
                  Every Piece. Considered.
                </h2>
                <p className="hws-desc">
                  Slidez styles the whole outfit, from how the colors pair
                  <br /> to how the layers sit together.
                </p>
              </header>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="hws-model"
                src={figure?.src ?? "/how-we-style/model.webp"}
                width={420}
                height={655}
                alt={
                  figure?.alt ??
                  "A woman in a long black coat, black turtleneck, grey plaid mini skirt, sheer tights and black knee boots"
                }
                loading="lazy"
                decoding="async"
              />

              <svg
                className="hws-guides"
                viewBox="0 0 1586 992"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  ref={(el) => {
                    drawRefs.current[0] = el;
                  }}
                  className="hws-draw"
                  pathLength={1}
                  x1="598"
                  y1="483"
                  x2="750"
                  y2="541"
                />
                <path
                  ref={(el) => {
                    drawRefs.current[1] = el;
                  }}
                  className="hws-draw"
                  pathLength={1}
                  d="M655 603H632V690H655"
                />
                <path
                  ref={(el) => {
                    drawRefs.current[2] = el;
                  }}
                  className="hws-draw"
                  pathLength={1}
                  d="M655 700H632V817H655"
                />
                <line
                  ref={(el) => {
                    drawRefs.current[3] = el;
                  }}
                  className="hws-draw"
                  pathLength={1}
                  x1="1022"
                  y1="473"
                  x2="851"
                  y2="411"
                />
              </svg>

              <div className="hws-flats" aria-hidden="false">
                {look.pieces.map((piece, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={piece.src}
                    ref={i === 0 ? coatRef : knitRef}
                    className={`${i === 0 ? "hws-coat" : "hws-knit"}${look.pieceKind === "flat" ? "" : ` hws-own-${look.pieceKind}`}`}
                    src={piece.src}
                    alt={piece.alt}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>

              <svg
                className="hws-guides"
                viewBox="0 0 1586 992"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <circle
                  ref={(el) => {
                    dotRefs.current[0] = el;
                  }}
                  className="hws-dot"
                  cx="750"
                  cy="541"
                  r="4.5"
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[1] = el;
                  }}
                  className="hws-dot"
                  cx="851"
                  cy="411"
                  r="4.5"
                />
              </svg>

              <div className="hws-sw" aria-hidden="true">
                {look.swatches.map((hex, i) => (
                  <i
                    key={hex}
                    ref={(el) => {
                      swRefs.current[i] = el;
                    }}
                    style={{ background: hex }}
                  />
                ))}
              </div>

              <div className="hws-note hws-n1">
                <h3 ref={n1HRef}>Color matching</h3>
                <p ref={n1PRef}>{HWS_COPY.color}</p>
              </div>
              <div className="hws-note hws-n2">
                <h3 ref={n2HRef}>Balanced proportions</h3>
                <p ref={n2PRef}>{HWS_COPY.fit}</p>
              </div>
              <div className="hws-note hws-n3">
                <h3 ref={n3HRef}>{look.layerTitle ?? HWS_COPY.layerTitle}</h3>
                <p ref={n3PRef}>{HWS_COPY.layer}</p>
              </div>

              <Link className="hws-cta" href={EXPLORE_HREF}>
                Explore AI styling <ArrowIcon />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { HWS_LOOKS, HWS_COPY, OFFICE_LOOK, bracket };
