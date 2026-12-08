"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import Link from "next/link";
import "./how-we-style.css";

const SWATCHES = ["#10100f", "#595858", "#9a8d84"] as const;
const EXPLORE_HREF = "/ai-stylist";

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
export const HowWeStyleOverlay = forwardRef<HowWeStyleOverlayHandle>(
  function HowWeStyleOverlay(_, ref) {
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
        root.setAttribute("aria-hidden", op < 0.05 ? "true" : "false");

        const canClick = interactive && op > 0.5;
        cta.style.pointerEvents = canClick ? "auto" : "none";
        cta.tabIndex = canClick ? 0 : -1;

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
        aria-hidden="true"
      >
        <header className="hws-head">
          <p className="hws-eyebrow">HOW WE STYLE</p>
          <h2 className="hws-h" id="hws-h-desktop">
            Every piece. Considered.
          </h2>
          <p className="hws-desc">
            Our AI styling considers how colors, proportions,
            <br /> and layers work together across your outfit.
          </p>
        </header>

        {/* Aligned 1:1 with Hero .stage — only shown if user switched Hero away from the coat look */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={fallbackModelRef}
          className="hws-ov-model"
          src="/hero-carousel/onboarding_ai_stylist_model.png"
          width={444}
          height={788}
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
            x2="693"
            y2="477"
          />
          <path
            ref={(el) => {
              drawRefs.current[1] = el;
            }}
            className="hws-draw"
            pathLength={1}
            d="M599 531H579V608H599"
          />
          <path
            ref={(el) => {
              drawRefs.current[2] = el;
            }}
            className="hws-draw"
            pathLength={1}
            d="M599 616H579V719H599"
          />
          <line
            ref={(el) => {
              drawRefs.current[3] = el;
            }}
            className="hws-draw"
            pathLength={1}
            x1="915"
            y1="417"
            x2="768"
            y2="362"
          />
        </svg>

        <div className="hws-flats" aria-hidden="false">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={coatRef}
            className="hws-coat"
            src="/how-we-style/coat.webp"
            width={166}
            height={304}
            alt="Black wool coat"
            decoding="async"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={knitRef}
            className="hws-knit"
            src="/how-we-style/knit.webp"
            width={172}
            height={214}
            alt="Black ribbed turtleneck"
            decoding="async"
          />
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
            cx="693"
            cy="477"
            r="4.5"
          />
          <circle
            ref={(el) => {
              dotRefs.current[1] = el;
            }}
            className="hws-dot"
            cx="768"
            cy="362"
            r="4.5"
          />
        </svg>

        <div className="hws-sw" aria-hidden="true">
          {SWATCHES.map((hex, i) => (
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
          <p ref={n1PRef}>A palette that works together.</p>
        </div>
        <div className="hws-note hws-n2">
          <h3 ref={n2HRef}>Balanced proportions</h3>
          <p ref={n2PRef}>Fits and lengths considered together.</p>
        </div>
        <div className="hws-note hws-n3">
          <h3 ref={n3HRef}>Thoughtful layering</h3>
          <p ref={n3PRef}>Shapes and textures that complement each other.</p>
        </div>

        <Link
          ref={ctaRef}
          className="hws-cta"
          href={EXPLORE_HREF}
          tabIndex={-1}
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
export default function HowWeStyle() {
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

    const phone = window.matchMedia("(max-width: 960px)");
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
                  Every piece. Considered.
                </h2>
                <p className="hws-desc">
                  Our AI styling considers how colors, proportions,
                  <br /> and layers work together across your outfit.
                </p>
              </header>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="hws-model"
                src="/how-we-style/model.webp"
                width={420}
                height={655}
                alt="A woman in a long black coat, black turtleneck, grey plaid mini skirt, sheer tights and black knee boots"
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={coatRef}
                  className="hws-coat"
                  src="/how-we-style/coat.webp"
                  width={166}
                  height={304}
                  alt="Black wool coat"
                  loading="lazy"
                  decoding="async"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  ref={knitRef}
                  className="hws-knit"
                  src="/how-we-style/knit.webp"
                  width={172}
                  height={214}
                  alt="Black ribbed turtleneck"
                  loading="lazy"
                  decoding="async"
                />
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
                {SWATCHES.map((hex, i) => (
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
                <p ref={n1PRef}>A palette that works together.</p>
              </div>
              <div className="hws-note hws-n2">
                <h3 ref={n2HRef}>Balanced proportions</h3>
                <p ref={n2PRef}>Fits and lengths considered together.</p>
              </div>
              <div className="hws-note hws-n3">
                <h3 ref={n3HRef}>Thoughtful layering</h3>
                <p ref={n3PRef}>
                  Shapes and textures that complement each other.
                </p>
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
