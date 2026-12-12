"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { trackDownloadClick } from "@/lib/gtag";
import "./share-inspiration.css";

const DOWNLOAD_URL = "https://linkly.link/2FWYm";

type Gender = "w" | "m";

type ShareContent = {
  modelSrc: string;
  modelAlt: string;
  fallbackModelSrc: string;
  pin: { src: string; alt: string; caption: string };
  tiktok: { src: string; alt: string; handle: string; caption: string };
  google: {
    query: string;
    r1: { src: string; alt: string };
    r2: { src: string; alt: string };
  };
  instagram: { handle: string; src: string; alt: string };
  pieces: readonly [
    { src: string; name: string; brand: string },
    { src: string; name: string; brand: string },
    { src: string; name: string; brand: string },
  ];
};

const CONTENT: Record<Gender, ShareContent> = {
  w: {
    modelSrc: "/share-inspiration/model-w.webp",
    modelAlt:
      "A woman in a long black coat, black turtleneck, grey plaid mini skirt, sheer tights and black knee boots",
    fallbackModelSrc: "/hero-carousel/onboarding_ai_stylist_model.webp",
    pin: {
      src: "/share-inspiration/insp-1-w.webp",
      alt: "Pinterest pin: camel trench coat with wide black trousers",
      caption: "Camel coat and wide trousers",
    },
    tiktok: {
      src: "/share-inspiration/insp-8-w.webp",
      alt: "TikTok photo post: black blazer over a navy knit",
      handle: "@ninastyle",
      caption: "Blazer weather 4 ways",
    },
    google: {
      query: "cream knit outfit",
      r1: {
        src: "/share-inspiration/insp-6-w.webp",
        alt: "Google Images result: cream cable knit with belted trousers",
      },
      r2: {
        src: "/share-inspiration/insp-2-w.webp",
        alt: "Google Images result: navy knit with olive trousers",
      },
    },
    instagram: {
      handle: "clara.wears",
      src: "/share-inspiration/insp-5-w.webp",
      alt: "Instagram post: brown leather jacket, black top and light trousers",
    },
    pieces: [
      { src: "/share-inspiration/g-bomber-w.webp", name: "Leather jacket", brand: "Mango" },
      { src: "/share-inspiration/g-crew-w.webp", name: "Crewneck knit", brand: "COS" },
      { src: "/share-inspiration/g-jeans-w.webp", name: "Wide-leg jeans", brand: "Zara" },
    ],
  },
  m: {
    modelSrc: "/share-inspiration/model-m.webp",
    modelAlt:
      "A man in a black wool bomber jacket, cream knit sweater, and taupe tailored trousers",
    fallbackModelSrc: "/hero-carousel/look_m_office.webp",
    pin: {
      src: "/share-inspiration/insp-1-m.webp",
      alt: "Pinterest pin: navy polo with white tailored trousers",
      caption: "Navy polo and white trousers",
    },
    tiktok: {
      src: "/share-inspiration/insp-8-m.webp",
      alt: "TikTok photo post: black racing jacket over black denim",
      handle: "@ethanfits",
      caption: "Jacket weather 4 ways",
    },
    google: {
      query: "smart casual outfit",
      r1: {
        src: "/share-inspiration/insp-6-m.webp",
        alt: "Google Images result: light blue shirt with white trousers",
      },
      r2: {
        src: "/share-inspiration/insp-2-m.webp",
        alt: "Google Images result: navy quarter-zip with cream trousers",
      },
    },
    instagram: {
      handle: "marcus.wears",
      src: "/share-inspiration/insp-5-m.webp",
      alt: "Instagram post: brown leather jacket, black turtleneck and black trousers",
    },
    pieces: [
      { src: "/share-inspiration/g-bomber-m.webp", name: "Leather jacket", brand: "Mango" },
      { src: "/share-inspiration/g-crew-m.webp", name: "Knit turtleneck", brand: "Zara" },
      { src: "/share-inspiration/g-jeans-m.webp", name: "Tailored trousers", brand: "H&M" },
    ],
  },
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const win = (p: number, a: number, b: number) =>
  easeOut(clamp((p - a) / (b - a)));
const U = (n: number) => `calc(var(--u) * ${n})`;

function rise(el: HTMLElement | null, t: number, d = 6) {
  if (!el) return;
  el.style.opacity = String(t);
  el.style.transform = `translateY(${(1 - t) * d}px)`;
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

export type ShareInspirationOverlayHandle = {
  /**
   * Imperatively drives the Share Inspiration scroll story inside Hero's 1440×900 sticky frame.
   * When `showFallbackModel` is true (user switched Hero away from the default office coat look),
   * shows the matching coat character aligned 1:1 with Hero's `.stage`.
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
 * as Feature 02 (directly after HowWeStyleOverlay), sharing the exact same
 * header, character anchor, typography, connectors, and bottom CTA pattern.
 */
export const ShareInspirationOverlay = forwardRef<
  ShareInspirationOverlayHandle,
  { gender?: Gender }
>(function ShareInspirationOverlay({ gender = "w" }, ref) {
    const content = CONTENT[gender];
    const rootRef = useRef<HTMLElement>(null);
    const fallbackModelRef = useRef<HTMLImageElement>(null);

    const pinRef = useRef<HTMLElement>(null);
    const ttRef = useRef<HTMLElement>(null);
    const giRef = useRef<HTMLElement>(null);
    const igRef = useRef<HTMLElement>(null);
    const hlRef = useRef<HTMLSpanElement>(null);

    const sendRef = useRef<HTMLDivElement>(null);
    const slotImgRef = useRef<HTMLImageElement>(null);
    const lblToRef = useRef<HTMLSpanElement>(null);
    const lblDoneRef = useRef<HTMLSpanElement>(null);
    const tileBRef = useRef<HTMLElement>(null);
    const tileSvgRef = useRef<SVGSVGElement>(null);
    const thumbRef = useRef<HTMLDivElement>(null);

    const n1HRef = useRef<HTMLHeadingElement>(null);
    const n2HRef = useRef<HTMLHeadingElement>(null);
    const n3HRef = useRef<HTMLHeadingElement>(null);

    const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
    const drawRefs = useRef<(SVGLineElement | null)[]>([]);
    const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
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

      if (
        fallbackModelRef.current &&
        typeof fallbackModelRef.current.decode === "function"
      ) {
        fallbackModelRef.current.decode().catch(() => {});
      }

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
        const ig = igRef.current;
        const pin = pinRef.current;
        const tt = ttRef.current;
        const gi = giRef.current;
        const hl = hlRef.current;
        const send = sendRef.current;
        const slotImg = slotImgRef.current;
        const lblTo = lblToRef.current;
        const lblDone = lblDoneRef.current;
        const tileB = tileBRef.current;
        const tileSvg = tileSvgRef.current;
        const thumb = thumbRef.current;
        const cta = ctaRef.current;

        if (
          !root ||
          !ig ||
          !pin ||
          !tt ||
          !gi ||
          !hl ||
          !send ||
          !slotImg ||
          !lblTo ||
          !lblDone ||
          !tileB ||
          !tileSvg ||
          !thumb ||
          !cta
        ) {
          return;
        }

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

        // Reduced motion: show finished composition immediately
        if (reduceRef.current) {
          ig.style.opacity = "1";
          ig.style.transform = "";
          ig.style.boxShadow =
            "0 0 0 1px rgba(0,0,0,.08), 0 9px 25px rgba(0,0,0,.07)";
          [pin, tt, gi].forEach((el) => {
            el.style.opacity = "0";
            el.style.transform = "";
            el.style.filter = "";
          });
          hl.style.setProperty("--hl", "0");
          send.style.opacity = "1";
          send.style.transform = "";
          thumb.style.opacity = "0";
          slotImg.style.opacity = "1";
          lblTo.style.opacity = "0";
          lblDone.style.opacity = "1";
          tileSvg.style.opacity = "1";
          tileB.style.opacity = "0";
          [
            n1HRef.current,
            n2HRef.current,
            n3HRef.current,
          ].forEach((el) => rise(el, 1, 0));
          itemRefs.current.forEach((li) => rise(li, 1, 0));
          drawRefs.current.forEach((d) => {
            if (d) d.style.strokeDashoffset = "0";
          });
          dotRefs.current.forEach((d) => {
            if (d) d.style.opacity = "1";
          });
          return;
        }

        /* 1 · Discover: the four sources arrive, Instagram takes the lead */
        const lead = win(p, 0.2, 0.28);
        const back = win(p, 0.36, 0.5);
        const gone = win(p, 0.58, 0.64);
        const igArrive = win(p, 0.02, 0.1);
        const leadActive = lead * (1 - gone);

        ig.style.opacity = String(igArrive);
        ig.style.transform = `translateY(${(1 - igArrive) * 8}px) scale(${
          1 + 0.04 * leadActive
        })`;
        ig.style.boxShadow = `0 0 0 1px rgba(0,0,0,.08),0 ${lerp(
          9,
          20,
          leadActive
        )}px ${lerp(25, 42, leadActive)}px rgba(0,0,0,${lerp(
          0.07,
          0.13,
          leadActive
        )})`;

        const others: readonly [
          HTMLElement,
          number,
          number,
          readonly [number, number],
        ][] = [
          [pin, 0.04, 0.12, [0, 0]],
          [tt, 0.06, 0.14, [36, -9]],
          [gi, 0.08, 0.16, [26, 36]],
        ];

        for (const [el, a, b, o] of others) {
          const t = win(p, a, b);
          el.style.opacity = String(
            t * lerp(1, 0.4, lead) * lerp(1, 0.4, back) * (1 - gone)
          );
          el.style.transform = `translate(${o[0] * back}px, ${
            (1 - t) * 7 + o[1] * back
          }px)`;
          el.style.filter = `blur(${lead + back}px)`;
        }

        rise(n1HRef.current, win(p, 0.1, 0.18));

        /* 2 · Share: share icon wakes, control rises, thumbnail arcs into slot */
        hl.style.setProperty(
          "--hl",
          String(win(p, 0.32, 0.37) * (1 - win(p, 0.52, 0.56)))
        );
        rise(send, win(p, 0.37, 0.43), 10);

        const f = win(p, 0.43, 0.52);
        const tx = lerp(448, 372, f);
        const ty = lerp(414, 626, f) - Math.sin(f * Math.PI) * 52;
        const ts = lerp(1.6, 1, f);
        thumb.style.transform = `translate(${tx}px, ${ty}px) scale(${ts})`;
        thumb.style.opacity = f > 0 && f < 1 ? "1" : "0";

        const landed = win(p, 0.52, 0.55);
        slotImg.style.opacity = String(landed);
        lblTo.style.opacity = String(1 - landed);
        lblDone.style.opacity = String(landed);
        tileSvg.style.opacity = String(landed);
        tileB.style.opacity = String(1 - landed);

        rise(n2HRef.current, win(p, 0.46, 0.54));

        /* 3 · Recreate: pieces arrive, guides draw in, dots appear, Recreate note rises */
        itemRefs.current.forEach((li, i) =>
          rise(li, win(p, 0.72 + i * 0.03, 0.78 + i * 0.03), 10)
        );
        drawRefs.current.forEach((d, i) => {
          if (d) {
            d.style.strokeDashoffset = String(
              1 - win(p, 0.75 + i * 0.03, 0.83 + i * 0.03)
            );
          }
        });
        dotRefs.current.forEach((d, i) => {
          if (d) {
            d.style.opacity = String(win(p, 0.82 + i * 0.03, 0.85 + i * 0.03));
          }
        });
        rise(n3HRef.current, win(p, 0.84, 0.9));
      },
    }));

    return (
      <section
        ref={rootRef}
        className="shi-overlay"
        data-screen-label="Share inspiration"
        aria-labelledby="shi-h-desktop"
        aria-hidden="true"
      >
        <header className="shi-head">
          <p className="shi-eyebrow">SHARE INSPIRATION</p>
          <h2 className="shi-h" id="shi-h-desktop">
            Share the Look. Find the Pieces.
          </h2>
          <p className="shi-desc">
            Found an outfit on Instagram, Pinterest, TikTok, or Google Images?
            Share the outfit photo with Slidez.
            <br /> We&rsquo;ll find pieces from real brands to help you
            recreate the look.
          </p>
        </header>

        {/* Aligned 1:1 with Hero .stage — only shown if user switched Hero away from the coat look */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={fallbackModelRef}
          className="shi-ov-model"
          src={content.fallbackModelSrc}
          width={444}
          height={788}
          alt=""
          aria-hidden="true"
          decoding="async"
        />

        {/* Discover: platform sources */}
        <figure ref={pinRef} className="shi-card shi-pin">
          <div className="ph">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.pin.src}
              alt={content.pin.alt}
              loading="lazy"
              decoding="async"
            />
            <span className="save">Save</span>
          </div>
          <figcaption>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/share-inspiration/icon-pinterest.png"
              alt=""
              aria-hidden="true"
            />
            {content.pin.caption}
          </figcaption>
        </figure>

        <figure ref={ttRef} className="shi-card shi-tt">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content.tiktok.src}
            alt={content.tiktok.alt}
            loading="lazy"
            decoding="async"
          />
          <span className="badge">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/share-inspiration/icon-tiktok.png"
              alt=""
              aria-hidden="true"
            />
            Photo
          </span>
          <span className="cap">
            <b>{content.tiktok.handle}</b>
            {content.tiktok.caption}
          </span>
        </figure>

        <figure ref={giRef} className="shi-card shi-gi">
          <div className="bar">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/share-inspiration/icon-google.png"
              alt=""
              aria-hidden="true"
            />
            {content.google.query}
          </div>
          <div className="grid">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.google.r1.src}
              alt={content.google.r1.alt}
              loading="lazy"
              decoding="async"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.google.r2.src}
              alt={content.google.r2.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        </figure>

        <figure ref={igRef} className="shi-card shi-ig">
          <header>
            <span className="av" aria-hidden="true">
              <i />
            </span>
            <span>{content.instagram.handle}</span>
            <svg
              viewBox="0 0 24 24"
              fill="#000"
              aria-hidden="true"
              width="16"
              height="16"
            >
              <circle cx="5" cy="12" r="1.6" />
              <circle cx="12" cy="12" r="1.6" />
              <circle cx="19" cy="12" r="1.6" />
            </svg>
          </header>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ph"
            src={content.instagram.src}
            alt={content.instagram.alt}
            loading="eager"
            decoding="async"
          />
          <footer aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000"
              strokeWidth="1.6"
            >
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000"
              strokeWidth="1.6"
            >
              <path d="M20 12a8 8 0 1 1-3.2-6.4L20 4v5h-5" />
            </svg>
            <span ref={hlRef} className="send">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="#000"
                strokeWidth="1.6"
                strokeLinejoin="round"
              >
                <path d="M21 3 3 10l7 3 3 7z" />
              </svg>
            </span>
          </footer>
        </figure>

        <div className="shi-note shi-n1">
          <h3 ref={n1HRef}>Find a look</h3>
        </div>

        {/* Share: the photo goes to Slidez */}
        <div
          ref={sendRef}
          className="shi-send"
          role="img"
          aria-label="The Instagram photo, sent to Slidez"
        >
          <span className="slot">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={slotImgRef}
              src={content.instagram.src}
              alt=""
            />
          </span>
          <span className="lbl" aria-hidden="true">
            <span ref={lblToRef} className="to">
              Share to Slidez
            </span>
            <span ref={lblDoneRef} className="done">
              Sent to Slidez
            </span>
          </span>
          <span className="tile" aria-hidden="true">
            <b ref={tileBRef}>S</b>
            <svg
              ref={tileSvgRef}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
        </div>

        <div ref={thumbRef} className="shi-thumb" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={content.instagram.src} alt="" />
        </div>

        <div className="shi-note shi-n2">
          <h3 ref={n2HRef}>Share the photo</h3>
        </div>

        {/* Recreate: guides & pieces */}
        <svg
          className="shi-guides"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            ref={(el) => {
              drawRefs.current[0] = el;
            }}
            className="shi-draw"
            pathLength={1}
            x1="892"
            y1="326"
            x2="768"
            y2="362"
          />
          <line
            ref={(el) => {
              drawRefs.current[1] = el;
            }}
            className="shi-draw"
            pathLength={1}
            x1="892"
            y1="418"
            x2="716"
            y2="330"
          />
          <line
            ref={(el) => {
              drawRefs.current[2] = el;
            }}
            className="shi-draw"
            pathLength={1}
            x1="892"
            y1="510"
            x2="698"
            y2="492"
          />
          <circle
            ref={(el) => {
              dotRefs.current[0] = el;
            }}
            className="shi-dot"
            cx="768"
            cy="362"
            r="4.5"
          />
          <circle
            ref={(el) => {
              dotRefs.current[1] = el;
            }}
            className="shi-dot"
            cx="716"
            cy="330"
            r="4.5"
          />
          <circle
            ref={(el) => {
              dotRefs.current[2] = el;
            }}
            className="shi-dot"
            cx="698"
            cy="492"
            r="4.5"
          />
        </svg>

        <div className="shi-pieces">
          <ul>
            {content.pieces.map((piece, i) => (
              <li
                key={piece.name}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={piece.src}
                  width={64}
                  height={80}
                  alt={piece.name}
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <b>{piece.name}</b>
                  <small>{piece.brand}</small>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="shi-note shi-n3">
          <h3 ref={n3HRef}>Shop the pieces</h3>
        </div>

        <a
          ref={ctaRef}
          className="shi-cta"
          href={DOWNLOAD_URL}
          onClick={trackDownloadClick}
          data-track="share_inspiration_cta_clicked"
          tabIndex={-1}
        >
          Get the App <ArrowIcon />
        </a>
      </section>
    );
  });

/**
 * Standalone responsive Share Inspiration section.
 * Used in Hero's mobile flow (<= 900px, no pinning, viewport reveals) and also works standalone on desktop.
 */
export default function ShareInspiration({
  gender = "w",
  figure,
}: {
  gender?: Gender;
  figure?: { src: string; alt: string };
}) {
  const content = CONTENT[gender];
  const secRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);

  const pinRef = useRef<HTMLElement>(null);
  const ttRef = useRef<HTMLElement>(null);
  const giRef = useRef<HTMLElement>(null);
  const igRef = useRef<HTMLElement>(null);
  const hlRef = useRef<HTMLSpanElement>(null);

  const sendRef = useRef<HTMLDivElement>(null);
  const slotImgRef = useRef<HTMLImageElement>(null);
  const lblToRef = useRef<HTMLSpanElement>(null);
  const lblDoneRef = useRef<HTMLSpanElement>(null);
  const tileBRef = useRef<HTMLElement>(null);
  const tileSvgRef = useRef<SVGSVGElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  const n1HRef = useRef<HTMLHeadingElement>(null);
  const n2HRef = useRef<HTMLHeadingElement>(null);
  const n3HRef = useRef<HTMLHeadingElement>(null);

  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const drawRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);

  useEffect(() => {
    const sec = secRef.current;
    const scroller = scrollerRef.current;
    const model = modelRef.current;
    const ig = igRef.current;
    const pin = pinRef.current;
    const tt = ttRef.current;
    const gi = giRef.current;
    const hl = hlRef.current;
    const send = sendRef.current;
    const slotImg = slotImgRef.current;
    const lblTo = lblToRef.current;
    const lblDone = lblDoneRef.current;
    const tileB = tileBRef.current;
    const tileSvg = tileSvgRef.current;
    const thumb = thumbRef.current;

    if (
      !sec ||
      !scroller ||
      !model ||
      !ig ||
      !pin ||
      !tt ||
      !gi ||
      !hl ||
      !send ||
      !slotImg ||
      !lblTo ||
      !lblDone ||
      !tileB ||
      !tileSvg ||
      !thumb
    ) {
      return;
    }

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduce) return;

    const phone = window.matchMedia("(max-width: 1100px)");
    sec.classList.add("shi-scrolly");

    drawRefs.current.forEach((d) => {
      if (d) d.style.strokeDasharray = "1";
    });

    let queued = false;
    let rafId = 0;

    const desktop = (p: number) => {
      /* 1 · Discover */
      const lead = win(p, 0.2, 0.28);
      const back = win(p, 0.36, 0.5);
      const gone = win(p, 0.58, 0.64);
      const igArrive = win(p, 0.02, 0.1);
      const leadActive = lead * (1 - gone);

      ig.style.opacity = String(igArrive);
      ig.style.transform = `translateY(${(1 - igArrive) * 8}px) scale(${
        1 + 0.04 * leadActive
      })`;
      ig.style.boxShadow = `0 0 0 1px rgba(0,0,0,.08),0 ${U(
        lerp(10, 22, leadActive)
      )} ${U(lerp(28, 48, leadActive))} rgba(0,0,0,${lerp(
        0.07,
        0.13,
        leadActive
      )})`;

      const others: readonly [
        HTMLElement,
        number,
        number,
        readonly [number, number],
      ][] = [
        [pin, 0.04, 0.12, [0, 0]],
        [tt, 0.06, 0.14, [40, -10]],
        [gi, 0.08, 0.16, [30, 40]],
      ];

      for (const [el, a, b, o] of others) {
        const t = win(p, a, b);
        el.style.opacity = String(
          t * lerp(1, 0.4, lead) * lerp(1, 0.4, back) * (1 - gone)
        );
        el.style.transform = `translate(${U(o[0] * back)}, ${U(
          (1 - t) * 8 + o[1] * back
        )})`;
        el.style.filter = `blur(${lead + back}px)`;
      }

      rise(n1HRef.current, win(p, 0.1, 0.18));

      /* 2 · Share */
      hl.style.setProperty(
        "--hl",
        String(win(p, 0.32, 0.37) * (1 - win(p, 0.52, 0.56)))
      );
      rise(send, win(p, 0.37, 0.43), 10);

      const f = win(p, 0.43, 0.52);
      const x = lerp(505, 419, f);
      const y = lerp(467, 709, f) - Math.sin(f * Math.PI) * 60;
      const s = lerp(1.6, 1, f);
      thumb.style.transform = `translate(${U(x)}, ${U(y)}) scale(${s})`;
      thumb.style.opacity = f > 0 && f < 1 ? "1" : "0";

      const landed = win(p, 0.52, 0.55);
      slotImg.style.opacity = String(landed);
      lblTo.style.opacity = String(1 - landed);
      lblDone.style.opacity = String(landed);
      tileSvg.style.opacity = String(landed);
      tileB.style.opacity = String(1 - landed);

      rise(n2HRef.current, win(p, 0.46, 0.54));

      /* 3 · Recreate */
      model.style.setProperty("--w", String(win(p, 0.62, 0.74)));
      itemRefs.current.forEach((li, i) =>
        rise(li, win(p, 0.72 + i * 0.03, 0.78 + i * 0.03), 10)
      );
      drawRefs.current.forEach((d, i) => {
        if (d) {
          d.style.strokeDashoffset = String(
            1 - win(p, 0.75 + i * 0.03, 0.83 + i * 0.03)
          );
        }
      });
      dotRefs.current.forEach((d, i) => {
        if (d) {
          d.style.opacity = String(win(p, 0.82 + i * 0.03, 0.85 + i * 0.03));
        }
      });
      rise(n3HRef.current, win(p, 0.84, 0.9));
    };

    const mobile = () => {
      const vh = window.innerHeight;
      const revealT = (el: HTMLElement | null) =>
        el
          ? easeOut(clamp((vh * 0.92 - el.getBoundingClientRect().top) / (vh * 0.22)))
          : 1;

      const els: (HTMLElement | null)[] = [
        n1HRef.current,
        ig,
        send,
        n2HRef.current,
        ...itemRefs.current,
        n3HRef.current,
      ];
      els.forEach((el) => rise(el, revealT(el)));

      slotImg.style.opacity = "1";
      lblDone.style.opacity = "1";
      tileSvg.style.opacity = "1";
      lblTo.style.opacity = "0";
      tileB.style.opacity = "0";
      model.style.setProperty("--w", "1");
    };

    const render = () => {
      queued = false;
      // Hidden copy (the pinned story/overlay is showing instead): nothing to animate, and
      // measuring it would force a reflow on every scroll frame.
      if (!sec.offsetParent) return;
      if (phone.matches) {
        mobile();
        return;
      }
      const denom = Math.max(1, scroller.offsetHeight - window.innerHeight);
      const r = scroller.getBoundingClientRect();
      desktop(clamp(-r.top / denom));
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
      sec.classList.remove("shi-scrolly");
    };
  }, []);

  return (
    <section
      ref={secRef}
      className="shi"
      data-screen-label="Share inspiration"
      aria-labelledby="shi-h"
    >
      <div ref={scrollerRef} className="shi-scroll">
        <div className="shi-pin-wrap">
          <div className="shi-stage">
            <div className="shi-in">
              <header className="shi-head">
                <p className="shi-eyebrow">SHARE INSPIRATION</p>
                <h2 className="shi-h" id="shi-h">
                  Share the Look. Find the Pieces.
                </h2>
                <p className="shi-desc">
                  Found an outfit on Instagram, Pinterest, TikTok, or Google
                  Images? Share the outfit photo with Slidez.
                  <br /> We&rsquo;ll find pieces from real brands to help you
                  recreate the look.
                </p>
              </header>

              <div ref={modelRef} className="shi-model">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="before"
                  src={figure?.src ?? content.modelSrc}
                  width={420}
                  height={655}
                  alt={figure?.alt ?? content.modelAlt}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <figure ref={pinRef} className="shi-card shi-pin">
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.pin.src}
                    alt={content.pin.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="save">Save</span>
                </div>
                <figcaption>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/share-inspiration/icon-pinterest.png"
                    alt=""
                    aria-hidden="true"
                  />
                  {content.pin.caption}
                </figcaption>
              </figure>

              <figure ref={ttRef} className="shi-card shi-tt">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.tiktok.src}
                  alt={content.tiktok.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span className="badge">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/share-inspiration/icon-tiktok.png"
                    alt=""
                    aria-hidden="true"
                  />
                  Photo
                </span>
                <span className="cap">
                  <b>{content.tiktok.handle}</b>
                  {content.tiktok.caption}
                </span>
              </figure>

              <figure ref={giRef} className="shi-card shi-gi">
                <div className="bar">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/share-inspiration/icon-google.png"
                    alt=""
                    aria-hidden="true"
                  />
                  {content.google.query}
                </div>
                <div className="grid">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.google.r1.src}
                    alt={content.google.r1.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.google.r2.src}
                    alt={content.google.r2.alt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </figure>

              <figure ref={igRef} className="shi-card shi-ig">
                <header>
                  <span className="av" aria-hidden="true">
                    <i />
                  </span>
                  <span>{content.instagram.handle}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="#000"
                    aria-hidden="true"
                    width="16"
                    height="16"
                  >
                    <circle cx="5" cy="12" r="1.6" />
                    <circle cx="12" cy="12" r="1.6" />
                    <circle cx="19" cy="12" r="1.6" />
                  </svg>
                </header>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="ph"
                  src={content.instagram.src}
                  alt={content.instagram.alt}
                  loading="lazy"
                  decoding="async"
                />
                <footer aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#000"
                    strokeWidth="1.6"
                  >
                    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#000"
                    strokeWidth="1.6"
                  >
                    <path d="M20 12a8 8 0 1 1-3.2-6.4L20 4v5h-5" />
                  </svg>
                  <span ref={hlRef} className="send">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#000"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    >
                      <path d="M21 3 3 10l7 3 3 7z" />
                    </svg>
                  </span>
                </footer>
              </figure>

              <div className="shi-note shi-n1">
                <h3 ref={n1HRef}>Find a look</h3>
              </div>

              <div
                ref={sendRef}
                className="shi-send"
                role="img"
                aria-label="The Instagram photo, sent to Slidez"
              >
                <span className="slot">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={slotImgRef}
                    src={content.instagram.src}
                    alt=""
                  />
                </span>
                <span className="lbl" aria-hidden="true">
                  <span ref={lblToRef} className="to">
                    Share to Slidez
                  </span>
                  <span ref={lblDoneRef} className="done">
                    Sent to Slidez
                  </span>
                </span>
                <span className="tile" aria-hidden="true">
                  <b ref={tileBRef}>S</b>
                  <svg
                    ref={tileSvgRef}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
              </div>

              <div ref={thumbRef} className="shi-thumb" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={content.instagram.src} alt="" />
              </div>

              <div className="shi-note shi-n2">
                <h3 ref={n2HRef}>Share the photo</h3>
              </div>

              <svg
                className="shi-guides"
                viewBox="0 0 1586 992"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  ref={(el) => {
                    drawRefs.current[0] = el;
                  }}
                  className="shi-draw"
                  pathLength={1}
                  x1="998"
                  y1="370"
                  x2="851"
                  y2="411"
                />
                <line
                  ref={(el) => {
                    drawRefs.current[1] = el;
                  }}
                  className="shi-draw"
                  pathLength={1}
                  x1="998"
                  y1="474"
                  x2="790"
                  y2="372"
                />
                <line
                  ref={(el) => {
                    drawRefs.current[2] = el;
                  }}
                  className="shi-draw"
                  pathLength={1}
                  x1="998"
                  y1="578"
                  x2="770"
                  y2="560"
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[0] = el;
                  }}
                  className="shi-dot"
                  cx="851"
                  cy="411"
                  r="4.5"
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[1] = el;
                  }}
                  className="shi-dot"
                  cx="790"
                  cy="372"
                  r="4.5"
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[2] = el;
                  }}
                  className="shi-dot"
                  cx="770"
                  cy="560"
                  r="4.5"
                />
              </svg>

              <div className="shi-pieces">
                <ul>
                  {content.pieces.map((piece, i) => (
                    <li
                      key={piece.name}
                      ref={(el) => {
                        itemRefs.current[i] = el;
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={piece.src}
                        width={64}
                        height={80}
                        alt={piece.name}
                        loading="lazy"
                        decoding="async"
                      />
                      <span>
                        <b>{piece.name}</b>
                        <small>{piece.brand}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="shi-note shi-n3">
                <h3 ref={n3HRef}>Shop the pieces</h3>
              </div>

              <a
                className="shi-cta"
                href={DOWNLOAD_URL}
                onClick={trackDownloadClick}
                data-track="share_inspiration_cta_clicked"
              >
                Get the App <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export { CONTENT as SHARE_CONTENT };
