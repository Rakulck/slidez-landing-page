"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import Link from "next/link";
import { trackDownloadClick, trackExtensionClick } from "@/lib/gtag";
import { useAuth } from "@/hooks/useAuth";
import "./hero-v4.css";

type Gender = "w" | "m";
type LookKey = "errands" | "office" | "weekend";
type ScrollDir = "d" | "u";

type GarmentTag = {
  side: "L" | "R";
  top: number;
  dotX: number;
  item: string;
  brand: string;
  logo: string;
};

type LookAsset = {
  key: LookKey;
  label: string;
  src: string;
  alt: string;
  tags: GarmentTag[];
};

type FeatureStep = {
  num: string;
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  href: string;
  external?: boolean;
  side: "sl" | "sr";
};

const H = 900;
const STAGE_WIDTH = 1440;
const TAG_LINE_LENGTH = 60; // 80% shorter than ~300px
const TAG_GAP = 10;
const WIPE_EASE = "cubic-bezier(.77,0,.175,1)";
const WIPE_DURATION = 700;
const CTA_TEXT = "Download app";
const DOWNLOAD_URL = "https://linkly.link/2FWYm";
const CHROME_EXTENSION_URL =
  "https://chromewebstore.google.com/detail/kdcmgmfnnheiegkakcbkdolehlgdlaak?utm_source=item-share-cb";

const LOOK_ORDER: { key: LookKey; label: string }[] = [
  { key: "errands", label: "Errands" },
  { key: "office", label: "Office" },
  { key: "weekend", label: "Weekend" },
];

const LOOKS: Record<Gender, LookAsset[]> = {
  w: [
    {
      key: "errands",
      label: "Errands",
      src: "/hero-carousel/paywall_hm_model.png",
      alt: "Light-wash denim jacket, yellow top, relaxed jeans, and white sneakers",
      tags: [
        {
          side: "L",
          top: 415,
          dotX: 642,
          item: "Denim jacket",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
        {
          side: "R",
          top: 540,
          dotX: 764,
          item: "Relaxed jeans",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 595,
          dotX: 634,
          item: "Shoulder bag",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
      ],
    },
    {
      key: "office",
      label: "Office",
      src: "/hero-carousel/onboarding_ai_stylist_model.png",
      alt: "Tailored black coat, black turtleneck, plaid mini skirt, and knee-high leather boots",
      tags: [
        {
          side: "L",
          top: 408,
          dotX: 652,
          item: "Wool coat",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 472,
          dotX: 774,
          item: "Plaid skirt",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "L",
          top: 585,
          dotX: 642,
          item: "Leather boots",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "weekend",
      label: "Weekend",
      src: "/hero-carousel/paywall_mango_model.png",
      alt: "Black halter top, terracotta satin wrap maxi skirt, and quilted mini bag",
      tags: [
        {
          side: "L",
          top: 412,
          dotX: 664,
          item: "Halter top",
          brand: "Lululemon",
          logo: "/hero-carousel/paywall_lululemon_logo.png",
        },
        {
          side: "R",
          top: 512,
          dotX: 778,
          item: "Quilted bag",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 585,
          dotX: 666,
          item: "Satin wrap skirt",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
      ],
    },
  ],
  m: [
    {
      key: "errands",
      label: "Errands",
      src: "/hero-carousel/paywall_men4_model.png",
      alt: "Navy quarter-zip pullover, cream relaxed trousers, white sneakers, and canvas tote",
      tags: [
        {
          side: "L",
          top: 415,
          dotX: 640,
          item: "Quarter-zip",
          brand: "Lululemon",
          logo: "/hero-carousel/paywall_lululemon_logo.png",
        },
        {
          side: "R",
          top: 550,
          dotX: 766,
          item: "Pleated trousers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "office",
      label: "Office",
      src: "/hero-carousel/paywall_men3_model.png",
      alt: "Brown leather jacket, black turtleneck, tailored black trousers, and Chelsea boots",
      tags: [
        {
          side: "L",
          top: 410,
          dotX: 638,
          item: "Leather jacket",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "R",
          top: 472,
          dotX: 772,
          item: "Knit turtleneck",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 560,
          dotX: 676,
          item: "Tailored trousers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "weekend",
      label: "Weekend",
      src: "/hero-carousel/paywall_men2_model.png",
      alt: "Black vintage leather racing jacket, black denim, and black sneakers",
      tags: [
        {
          side: "L",
          top: 415,
          dotX: 638,
          item: "Racing jacket",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 555,
          dotX: 766,
          item: "Black denim",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
  ],
};

const FEATURES: FeatureStep[] = [
  {
    num: "01",
    eyebrow: "Feature 01 / Personal AI Stylist",
    heading: "Styled for your colors and proportions",
    body: "Slidez reads your skin undertone, seasonal color palette, and body proportions to recommend silhouettes, cuts, and shades built specifically for you.",
    ctaLabel: "Explore AI Stylist",
    href: "/ai-stylist",
    side: "sl",
  },
  {
    num: "02",
    eyebrow: "Feature 02 / Inspo Sharing",
    heading: "Share any inspo, get the pieces",
    body: "Spot an outfit on Instagram, Pinterest, or TikTok? Share it straight into Slidez to break down the look, match every piece from real stores, and try it on yourself.",
    ctaLabel: "Try from anywhere",
    href: "/try-on-from-anywhere",
    side: "sr",
  },
  {
    num: "03",
    eyebrow: "Feature 03 / Prompt to Outfit",
    heading: "Enter any prompt, get the style you want",
    body: "Type the occasion, mood, or weather in plain words—like \"relaxed coffee date\" or \"sharp office layers\"—and see a complete head-to-toe look styled on you in seconds.",
    ctaLabel: "Generate outfits",
    href: "/ai-outfit-generator",
    side: "sl",
  },
  {
    num: "04",
    eyebrow: "Feature 04 / Chrome Extension",
    heading: "One click on any online store",
    body: "Browse Zara, H&M, ASOS, or any store on the web and click the Slidez Chrome extension to preview how clothes look on your body before you buy.",
    ctaLabel: "Add to Chrome",
    href: CHROME_EXTENSION_URL,
    external: true,
    side: "sr",
  },
];

type TransitionState = {
  id: number;
  fromGender: Gender;
  fromLook: LookKey;
  toGender: Gender;
  toLook: LookKey;
} | null;

type SceneState = {
  step: number; // 0 = hero, 1..4 = features
  prevFi: number; // previous active feature index (0..3) or -1
  dir: ScrollDir;
};

// Lightly damped spring (~2-3% overshoot) sampled into WAAPI keyframes
const spring = (t: number) =>
  1 - Math.exp(-7 * t) * (Math.cos(6 * t) + (7 / 6) * Math.sin(6 * t));

const springKeyframes = (
  from: Record<string, number>,
  to: Record<string, number>,
  n = 60
): Keyframe[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const p = spring(i / n);
    const o: Record<string, string> = {};
    for (const k in from) {
      o[k] = `${from[k] + (to[k] - from[k]) * p}px`;
    }
    return o;
  });

const rectBox = (r: DOMRect) => ({
  left: r.left,
  top: r.top,
  width: r.width,
  height: r.height,
});

export default function Hero() {
  const { user, loading: authLoading } = useAuth();
  const [gender, setGender] = useState<Gender>("w");
  const [activeLook, setActiveLook] = useState<LookKey>("office");
  const [toggleAnim, setToggleAnim] = useState<"toR" | "toL" | null>(null);
  const [transition, setTransition] = useState<TransitionState>(null);
  const [scene, setScene] = useState<SceneState>({
    step: 0,
    prevFi: -1,
    dir: "d",
  });

  const pgRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const rgRef = useRef<HTMLDivElement>(null);
  const ndlRef = useRef<HTMLDivElement>(null);
  const nbRef = useRef<HTMLAnchorElement>(null);
  const actBtnRef = useRef<HTMLAnchorElement>(null);
  const secRef = useRef<HTMLElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<Record<string, HTMLImageElement | null>>({});

  // Refs for rAF scene loop (only call setState when step changes)
  const stepRef = useRef(-1);
  const dirRef = useRef<ScrollDir>("d");
  const dockedRef = useRef(false);
  const scaleRef = useRef(1);

  const busyRef = useRef(false);
  const seqRef = useRef(0);
  const activeAnimsRef = useRef<Animation[]>([]);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const cancelActiveAnims = useCallback(() => {
    activeAnimsRef.current.forEach((anim) => {
      anim.onfinish = null;
      anim.cancel();
    });
    activeAnimsRef.current = [];
  }, []);

  const runWipe = useCallback(
    (
      fromGender: Gender,
      fromLook: LookKey,
      toGender: Gender,
      toLook: LookKey,
      allowInterrupt = false
    ) => {
      if (!allowInterrupt && busyRef.current) return;
      if (fromGender === toGender && fromLook === toLook) return;

      cancelActiveAnims();
      setGender(toGender);
      setActiveLook(toLook);

      if (prefersReducedMotion()) {
        setTransition(null);
        busyRef.current = false;
        return;
      }

      busyRef.current = true;
      seqRef.current += 1;
      setTransition({
        id: seqRef.current,
        fromGender,
        fromLook,
        toGender,
        toLook,
      });
    },
    [cancelActiveAnims]
  );

  // Synchronized dual clip-path & scanline animation before paint (zero flicker/ghosting)
  useLayoutEffect(() => {
    if (!transition) return;

    const fromEl =
      imgRefs.current[`${transition.fromGender}-${transition.fromLook}`];
    const toEl = imgRefs.current[`${transition.toGender}-${transition.toLook}`];
    const scanEl = scanRef.current;

    if (!toEl) {
      busyRef.current = false;
      setTransition(null);
      return;
    }

    const anims: Animation[] = [];

    if (fromEl && fromEl !== toEl) {
      const exitAnim = fromEl.animate(
        [
          { clipPath: "inset(0% 0 0 0)" },
          { clipPath: "inset(100% 0 0 0)" },
        ],
        { duration: WIPE_DURATION, easing: WIPE_EASE, fill: "forwards" }
      );
      anims.push(exitAnim);
    }

    const wipeAnim = toEl.animate(
      [
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)" },
      ],
      { duration: WIPE_DURATION, easing: WIPE_EASE, fill: "forwards" }
    );
    anims.push(wipeAnim);

    if (scanEl) {
      const scanAnim = scanEl.animate(
        [
          { top: "0%", opacity: 0 },
          { opacity: 1, offset: 0.1 },
          { opacity: 1, offset: 0.9 },
          { top: "100%", opacity: 0 },
        ],
        { duration: WIPE_DURATION, easing: WIPE_EASE }
      );
      anims.push(scanAnim);
    }

    activeAnimsRef.current = anims;

    const currentId = transition.id;
    wipeAnim.onfinish = () => {
      if (seqRef.current !== currentId) return;
      activeAnimsRef.current = [];
      busyRef.current = false;
      setTransition(null);
    };

    return () => {
      anims.forEach((anim) => {
        anim.onfinish = null;
        anim.cancel();
      });
    };
  }, [transition]);

  // Pre-decode all hero cutout images so swaps never flash during decode
  useEffect(() => {
    Object.values(imgRefs.current).forEach((img) => {
      if (img && typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      cancelActiveAnims();
    };
  }, [cancelActiveAnims]);

  const handleLookClick = useCallback(
    (nextLook: LookKey) => {
      runWipe(gender, activeLook, gender, nextLook, false);
    },
    [gender, activeLook, runWipe]
  );

  const handleGenderClick = useCallback(
    (nextGender: Gender) => {
      if (nextGender === gender) return;
      setToggleAnim(null);
      requestAnimationFrame(() => {
        setToggleAnim(nextGender === "m" ? "toR" : "toL");
      });
      runWipe(gender, activeLook, nextGender, activeLook, true);
    },
    [gender, activeLook, runWipe]
  );

  const handleCycleLook = useCallback(() => {
    const idx = LOOK_ORDER.findIndex((item) => item.key === activeLook);
    const next = LOOK_ORDER[(idx + 1) % LOOK_ORDER.length].key;
    runWipe(gender, activeLook, gender, next, false);
  }, [gender, activeLook, runWipe]);

  // Pinned scene loop + 1440x900 fit scaling + spring navbar CTA docking
  useEffect(() => {
    const pg = pgRef.current;
    const frm = frameRef.current;
    const navEl = navRef.current;
    const rg = rgRef.current;
    const nw = ndlRef.current;
    const nb = nbRef.current;
    const act = actBtnRef.current;
    if (!pg || !frm || !navEl || !rg || !nw || !nb || !act) return;

    let dockAnims: Animation[] = [];
    let rafId = 0;

    const isMobileViewport = () => window.innerWidth <= 900;

    const fit = () => {
      if (isMobileViewport()) {
        scaleRef.current = 1;
        frm.style.transform = "";
        frm.style.top = "";
        return;
      }
      const k = Math.min(
        1,
        window.innerHeight / H,
        window.innerWidth / STAGE_WIDTH
      );
      scaleRef.current = k;
      frm.style.transform = `translateX(-50%) scale(${k})`;
      frm.style.top = `${Math.max(0, (window.innerHeight - H * k) / 2)}px`;
    };

    const cleanupGhost = () => {
      dockAnims.forEach((a) => a.cancel());
      dockAnims = [];
      document.querySelectorAll(".hs-ghost").forEach((el) => el.remove());
    };

    const setDock = (docking: boolean) => {
      dockedRef.current = docking;
      cleanupGhost();

      const bw = nb.offsetWidth + 4;
      const w0 = nw.offsetWidth;

      if (prefersReducedMotion() || isMobileViewport()) {
        pg.classList.toggle("scrolled", docking);
        nw.style.width = `${docking ? bw : 0}px`;
        nb.style.visibility = docking ? "visible" : "hidden";
        act.style.visibility = docking ? "hidden" : "";
        return;
      }

      // Measure target nav slot in final scrolled state without triggering transition
      navEl.style.transition = "none";
      pg.classList.toggle("scrolled", docking);
      void navEl.offsetWidth;
      const R = rg.getBoundingClientRect();
      pg.classList.toggle("scrolled", !docking);
      void navEl.offsetWidth;
      navEl.style.transition = "";
      pg.classList.toggle("scrolled", docking);

      const k = scaleRef.current;
      const nbW = nb.offsetWidth * k;
      const nbH = 40 * k;
      const pad = 4 * k;
      const slot = {
        left: R.right - pad - nbW,
        top: R.top + pad,
        width: nbW,
        height: nbH,
      };

      const actRect = rectBox(act.getBoundingClientRect());
      const fromRect = docking
        ? actRect
        : w0 > 0
          ? rectBox(nb.getBoundingClientRect())
          : slot;
      const toRect = docking ? slot : actRect;

      act.style.visibility = "hidden";
      nb.style.visibility = "hidden";

      const ghost = document.createElement("div");
      ghost.className = "hs-ghost";
      ghost.textContent = CTA_TEXT;
      Object.assign(ghost.style, {
        left: `${fromRect.left}px`,
        top: `${fromRect.top}px`,
        width: `${fromRect.width}px`,
        height: `${fromRect.height}px`,
        fontSize: `${14 * k}px`,
        borderRadius: `${24 * k}px`,
      });
      document.body.appendChild(ghost);

      const ga = ghost.animate(springKeyframes(fromRect, toRect), {
        duration: docking ? 1150 : 900,
        easing: "linear",
        fill: "forwards",
      });

      const wa = nw.animate(
        springKeyframes({ width: w0 }, { width: docking ? bw : 0 }),
        {
          duration: docking ? 1100 : 800,
          delay: docking ? 90 : 0,
          easing: "linear",
          fill: "forwards",
        }
      );

      dockAnims = [ga, wa];

      wa.onfinish = () => {
        nw.style.width = `${docking ? bw : 0}px`;
        wa.cancel();
      };

      ga.onfinish = () => {
        ghost.remove();
        if (docking) {
          nb.style.visibility = "visible";
        } else {
          act.style.visibility = "";
        }
      };
    };

    const initDock = () => {
      if (isMobileViewport()) return;
      const s = Math.max(0, -pg.getBoundingClientRect().top);
      if (s > H * 0.5) {
        dockedRef.current = true;
        pg.classList.add("scrolled");
        nw.style.width = `${nb.offsetWidth + 4}px`;
        nb.style.visibility = "visible";
        act.style.visibility = "hidden";
      }
    };

    const tick = () => {
      if (!isMobileViewport()) {
        const s = Math.max(0, -pg.getBoundingClientRect().top);
        const st = Math.min(4, Math.max(0, Math.round(s / H)));

        if (st !== stepRef.current) {
          const prevStep = stepRef.current;
          const prevFi = prevStep > 0 ? prevStep - 1 : -1;
          const nextDir: ScrollDir =
            prevStep === -1 ? "d" : st > prevStep ? "d" : "u";

          dirRef.current = nextDir;
          stepRef.current = st;

          setScene({ step: st, prevFi, dir: nextDir });
        }

        if (!dockedRef.current && s > H * 0.5) {
          setDock(true);
        } else if (dockedRef.current && s < H * 0.5 - 40) {
          setDock(false);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    fit();
    initDock();
    window.addEventListener("resize", fit);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", fit);
      cancelAnimationFrame(rafId);
      cleanupGhost();
    };
  }, []);

  // Custom 1:1 native-speed cursor inside the hero section (desktop fine pointer only)
  useEffect(() => {
    const sec = secRef.current;
    const cur = curRef.current;
    if (!sec || !cur) return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!finePointer || prefersReducedMotion()) return;

    const onPointerMove = (e: PointerEvent) => {
      if (sec.classList.contains("away")) {
        cur.style.opacity = "0";
        return;
      }
      const r = sec.getBoundingClientRect();
      const k = r.width / sec.offsetWidth || 1;
      const x = (e.clientX - r.left) / k;
      const y = (e.clientY - r.top) / k;
      cur.style.translate = `${x}px ${y}px`;
      cur.style.opacity = "1";

      const target = e.target as HTMLElement | null;
      const overInteractive = !!target?.closest("a, button");
      const overStage = !overInteractive && !!target?.closest(".stage");
      cur.classList.toggle("link", overInteractive);
      cur.classList.toggle("look", overStage);
    };

    const onPointerLeave = () => {
      cur.style.opacity = "0";
    };

    const onPointerDown = () => cur.classList.add("down");
    const onPointerUp = () => cur.classList.remove("down");

    sec.addEventListener("pointermove", onPointerMove, { passive: true });
    sec.addEventListener("pointerleave", onPointerLeave);
    sec.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      sec.removeEventListener("pointermove", onPointerMove);
      sec.removeEventListener("pointerleave", onPointerLeave);
      sec.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const isSignedIn = !authLoading && !!user && !user.isAnonymous;
  const accountLabel =
    user?.displayName?.trim().split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Account";

  const currentGenderLooks = LOOKS[gender];
  const currentLookAsset =
    currentGenderLooks.find((item) => item.key === activeLook) ??
    currentGenderLooks[0];

  const activeFeatureIdx = scene.step > 0 ? scene.step - 1 : -1;
  const isHeroAway = scene.step > 0;

  return (
    <div ref={pgRef} className="pg" data-dir={scene.dir}>
      {/* Scroll anchor targets for nav & deep links */}
      <div
        id="how-it-works"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: H,
          left: 0,
          height: 1,
          width: 1,
        }}
      />
      <div
        id="extension"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: H * 4,
          left: 0,
          height: 1,
          width: 1,
        }}
      />

      <div className="pin">
        <div ref={frameRef} className="frame">
          {/* Morphing Top Navigation (Nav B -> Scrolled Floating Pill) */}
          <nav ref={navRef} className="nav" aria-label="Main navigation">
            <Link className="wm" href="/">
              Slidez
            </Link>

            <div className="links">
              <a href="#how-it-works">How it works</a>
              <Link href="/blog">Blogs</Link>
              <a href="#faq">FAQs</a>
            </div>

            <div ref={rgRef} className="r rg glass">
              <Link className="signin" href="/login">
                {isSignedIn ? accountLabel : "Sign in"}
              </Link>
              <div ref={ndlRef} className="ndl">
                <a
                  ref={nbRef}
                  className="btn"
                  href={DOWNLOAD_URL}
                  onClick={trackDownloadClick}
                  data-track="nav_download_app_clicked"
                >
                  {CTA_TEXT}
                </a>
              </div>
            </div>
          </nav>

          {/* Hero Section */}
          <section
            ref={secRef}
            data-nav-theme="light-bg"
            data-g={gender}
            aria-label="Slidez AI Stylist hero"
            className={`hs shiftR${isHeroAway ? " away" : ""}`}
          >
            {/* Bottom-center Woman / Man Toggle */}
            <div className="tgw">
              <div
                className={`tg glass${toggleAnim ? ` ${toggleAnim}` : ""}`}
                data-g={gender}
                role="group"
                aria-label="Select style category"
              >
                <span className="knob" aria-hidden="true" />
                <button
                  type="button"
                  className={gender === "w" ? "on" : undefined}
                  aria-pressed={gender === "w"}
                  onClick={() => handleGenderClick("w")}
                >
                  Woman
                </button>
                <button
                  type="button"
                  className={gender === "m" ? "on" : undefined}
                  aria-pressed={gender === "m"}
                  onClick={() => handleGenderClick("m")}
                >
                  Man
                </button>
              </div>
            </div>

            {/* Editorial Bodoni Masthead */}
            <div className="mh" aria-hidden="true">
              STYLE
            </div>

            {/* Soft contact floor shadow */}
            <div className="floor" aria-hidden="true" />

            {/* Strictly Centered Character Stage — never moves or swaps during scroll */}
            <div
              className={`stage${isHeroAway ? " feat" : ""}`}
              role="button"
              tabIndex={isHeroAway ? -1 : 0}
              aria-label="Cycle to next outfit look"
              onClick={handleCycleLook}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleCycleLook();
                }
              }}
            >
              {(["w", "m"] as const).map((g) =>
                LOOKS[g].map((look) => {
                  const isCurrent = gender === g && activeLook === look.key;
                  const isLeaving =
                    transition !== null &&
                    transition.fromGender === g &&
                    transition.fromLook === look.key;
                  const isEntering =
                    transition !== null &&
                    transition.toGender === g &&
                    transition.toLook === look.key;
                  const isInitialLcp = g === "w" && look.key === "office";
                  const isOn = isCurrent || isLeaving;

                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={`${g}-${look.key}`}
                      ref={(el) => {
                        imgRefs.current[`${g}-${look.key}`] = el;
                      }}
                      className={`${g}${isOn ? " on" : ""}`}
                      src={look.src}
                      alt={look.alt}
                      loading="eager"
                      fetchPriority={isInitialLcp ? "high" : "low"}
                      decoding={isInitialLcp ? "sync" : "async"}
                      style={{
                        zIndex: isEntering ? 3 : isOn ? 2 : 1,
                      }}
                    />
                  );
                })
              )}

              <div ref={scanRef} className="scan" aria-hidden="true" />
            </div>

            {/* Compact Hero Garment Callout Tags (short solid black line + arrow + distinct brand logo) */}
            <div className="tags" aria-hidden="true">
              {(["w", "m"] as const).map((g) =>
                LOOKS[g].map((look) => {
                  const isActive = gender === g && activeLook === look.key;
                  return (
                    <div
                      key={`tags-${g}-${look.key}`}
                      className={`tagset${isActive ? " active" : ""}`}
                    >
                      {look.tags.map((tag, idx) => {
                        const isRight = tag.side === "R";
                        const lineLeft = isRight
                          ? tag.dotX
                          : tag.dotX - TAG_LINE_LENGTH;
                        const tagPosStyle = isRight
                          ? {
                              left: tag.dotX + TAG_LINE_LENGTH + TAG_GAP,
                              top: tag.top,
                              transform: "translateY(-50%)",
                            }
                          : {
                              right:
                                STAGE_WIDTH -
                                (tag.dotX - TAG_LINE_LENGTH - TAG_GAP),
                              top: tag.top,
                              transform: "translateY(-50%)",
                            };

                        return (
                          <div key={`${tag.item}-${idx}`}>
                            <div
                              className={`tag ${tag.side}`}
                              style={tagPosStyle}
                            >
                              <span className="tlogo">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={tag.logo}
                                  alt=""
                                  fetchPriority="low"
                                />
                              </span>
                              <div className="ttext">
                                <b>{tag.item}</b>
                                <i>{tag.brand}</i>
                              </div>
                            </div>
                            <div
                              className="tline"
                              style={{
                                left: lineLeft,
                                top: tag.top,
                                width: TAG_LINE_LENGTH,
                                transform: "translateY(-50%)",
                              }}
                            />
                            <div
                              className={`tarrow ${tag.side}`}
                              style={{
                                left: isRight ? tag.dotX + 3 : tag.dotX - 3,
                                top: tag.top,
                              }}
                            />
                            <div
                              className="dot"
                              style={{ left: tag.dotX, top: tag.top }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            {/* Right-side Look Selector with Hover Peek Previews */}
            <div className="looks" role="group" aria-label="Choose an occasion">
              {LOOK_ORDER.map(({ key, label }) => {
                const isOn = activeLook === key;
                const peekAsset = currentGenderLooks.find(
                  (item) => item.key === key
                );
                return (
                  <button
                    key={key}
                    type="button"
                    className={isOn ? "on" : undefined}
                    aria-pressed={isOn}
                    onClick={() => handleLookClick(key)}
                  >
                    {peekAsset && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        className="peek"
                        src={peekAsset.src}
                        alt=""
                        aria-hidden="true"
                        fetchPriority="low"
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Bottom-left Editorial Copy */}
            <div className="copy">
              <h1>
                Your AI stylist,
                <br />
                any look on you
              </h1>
              <p>
                Pick the day ahead and see the outfit on you before you get
                dressed.
              </p>
            </div>

            {/* Bottom-right Staggered-Roll Download CTA */}
            <div className="act">
              <a
                ref={actBtnRef}
                className="btn roll"
                href={DOWNLOAD_URL}
                onClick={trackDownloadClick}
                data-track="hero_download_app_clicked"
                aria-label={CTA_TEXT}
              >
                <span aria-hidden="true">
                  {[...CTA_TEXT].map((char, idx) => (
                    <span className="ch" key={`${char}-${idx}`}>
                      <i style={{ transitionDelay: `${idx * 18}ms` }}>
                        {char === " " ? "\u00A0" : char}
                      </i>
                    </span>
                  ))}
                </span>
              </a>
            </div>

            {/* Custom 1:1 Native-Speed Cursor */}
            <div ref={curRef} className="cur" aria-hidden="true">
              <span>Next look</span>
            </div>
          </section>

          {/* 4 Scroll-Pinned Feature Scenes — bouncy pop-in from behind the character */}
          {FEATURES.map((feat, idx) => {
            const isIn = idx === activeFeatureIdx;
            const isOut = idx === scene.prevFi && idx !== activeFeatureIdx;

            return (
              <section
                key={feat.num}
                className={`ft${isIn ? " in" : ""}${isOut ? " out" : ""}`}
                aria-label={feat.eyebrow}
                aria-hidden={!isIn}
              >
                <div className={`side ${feat.side}`}>
                  <span className="fi">{feat.eyebrow}</span>
                  <h2>{feat.heading}</h2>
                  <p>{feat.body}</p>
                  {feat.external ? (
                    <a
                      className="fl"
                      href={feat.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isIn ? 0 : -1}
                      onClick={trackExtensionClick}
                    >
                      {feat.ctaLabel}
                    </a>
                  ) : (
                    <Link
                      className="fl"
                      href={feat.href}
                      tabIndex={isIn ? 0 : -1}
                    >
                      {feat.ctaLabel}
                    </Link>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {/* Mobile Stacked Feature Cards (<= 900px) */}
      <div className="pg-mobile-features">
        {FEATURES.map((feat) => (
          <article key={`mobile-${feat.num}`} className="pg-mobile-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentLookAsset.src}
              alt={currentLookAsset.alt}
              loading="lazy"
            />
            <span className="fi">{feat.eyebrow}</span>
            <h2>{feat.heading}</h2>
            <p>{feat.body}</p>
            {feat.external ? (
              <a
                className="fl"
                href={feat.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackExtensionClick}
              >
                {feat.ctaLabel}
              </a>
            ) : (
              <Link className="fl" href={feat.href}>
                {feat.ctaLabel}
              </Link>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
