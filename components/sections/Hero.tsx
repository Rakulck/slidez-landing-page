"use client";

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import Link from "next/link";
import { trackDownloadClick } from "@/lib/gtag";
import { useAuth } from "@/hooks/useAuth";
import ShareInspiration, {
  ShareInspirationOverlay,
  type ShareInspirationOverlayHandle,
} from "./ShareInspiration";
import HowWeStyle, {
  HowWeStyleOverlay,
  type HowWeStyleOverlayHandle,
} from "./HowWeStyle";
import AiStylist, {
  AiStylistOverlay,
  type AiStylistOverlayHandle,
} from "./AiStylist";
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

const H = 900;
const HWS_ENTER = 450;
const HWS_PLAY_START = 650;
const HWS_PLAY_LEN = 1600;
const HWS_HOLD_END = 2450;
const HWS_EXIT_END = 2650;
const AIS_ENTER = 2650;
const AIS_PLAY_START = 2850;
const AIS_HOLD_END = 3750;
const AIS_EXIT_END = 3950;
const SHARE_ENTER = 3950;
const SHARE_PLAY_START = 4150;
const SHARE_PLAY_LEN = 3100;
const STAGE_WIDTH = 1440;
const TAG_LINE_LENGTH = 60; // 80% shorter than ~300px
const TAG_GAP = 10;
const WIPE_EASE = "cubic-bezier(.77,0,.175,1)";
const WIPE_DURATION = 700;
const CTA_TEXT = "Download app";
const DOWNLOAD_URL = "https://linkly.link/2FWYm";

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

type TransitionState = {
  id: number;
  fromGender: Gender;
  fromLook: LookKey;
  toGender: Gender;
  toLook: LookKey;
} | null;

type SceneState = {
  step: number; // 0 = hero, 1 = how we style, 2 = ai stylist, 3 = share inspiration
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
  const stageRef = useRef<HTMLDivElement>(null);
  const hwsOverlayRef = useRef<HowWeStyleOverlayHandle>(null);
  const shareOverlayRef = useRef<ShareInspirationOverlayHandle>(null);
  const aisOverlayRef = useRef<AiStylistOverlayHandle>(null);
  const isDefaultLookRef = useRef(true);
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
    isDefaultLookRef.current = gender === "w" && activeLook === "office";
  }, [gender, activeLook]);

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
        let st = 0;
        if (s >= SHARE_ENTER) st = 3;
        else if (s >= AIS_ENTER) st = 2;
        else if (s >= HWS_ENTER) st = 1;

        if (st !== stepRef.current) {
          const prevStep = stepRef.current;
          const nextDir: ScrollDir =
            prevStep === -1 ? "d" : st > prevStep ? "d" : "u";

          dirRef.current = nextDir;
          stepRef.current = st;

          setScene({ step: st, dir: nextDir });
        }

        const stageEl = stageRef.current;
        let nextStageOpacity = "";

        // Drive embedded How We Style overlay (step 1) in sync with Hero's centered .stage
        const hwsApi = hwsOverlayRef.current;
        if (hwsApi && stageEl) {
          const needFallback = !isDefaultLookRef.current;
          if (s < HWS_ENTER || s >= HWS_EXIT_END) {
            hwsApi.render(s < HWS_ENTER ? 0 : 1, 0, false, false);
          } else if (s < HWS_PLAY_START) {
            const inT = (s - HWS_ENTER) / (HWS_PLAY_START - HWS_ENTER);
            hwsApi.render(0, inT, inT > 0.5, needFallback);
            if (needFallback) nextStageOpacity = String(1 - inT);
          } else if (s <= HWS_HOLD_END) {
            const p = Math.min(1, (s - HWS_PLAY_START) / HWS_PLAY_LEN);
            hwsApi.render(p, 1, true, needFallback);
            if (needFallback) nextStageOpacity = "0";
          } else {
            const exitT = (s - HWS_HOLD_END) / (HWS_EXIT_END - HWS_HOLD_END);
            hwsApi.render(1, 1 - exitT, false, needFallback);
            if (needFallback) nextStageOpacity = String(exitT);
          }
        }

        // Drive embedded AI Stylist overlay (step 2) in sync with Hero's centered .stage
        const aisApi = aisOverlayRef.current;
        if (aisApi) {
          if (s < AIS_ENTER || s >= AIS_EXIT_END) {
            aisApi.render(0, false);
          } else if (s < AIS_PLAY_START) {
            const inT = (s - AIS_ENTER) / (AIS_PLAY_START - AIS_ENTER);
            aisApi.render(inT, inT > 0.5);
          } else if (s <= AIS_HOLD_END) {
            aisApi.render(1, true);
          } else {
            const exitT = (s - AIS_HOLD_END) / (AIS_EXIT_END - AIS_HOLD_END);
            aisApi.render(1 - exitT, false);
          }
        }

        // Drive embedded Share Inspiration overlay (step 3 — holds cleanly into FAQ unpin)
        const shareApi = shareOverlayRef.current;
        if (shareApi && stageEl) {
          const needFallback = !isDefaultLookRef.current;
          if (s < SHARE_ENTER) {
            shareApi.render(0, 0, false, false);
          } else if (s < SHARE_PLAY_START) {
            const inT = (s - SHARE_ENTER) / (SHARE_PLAY_START - SHARE_ENTER);
            shareApi.render(0, inT, inT > 0.5, needFallback);
            if (needFallback) nextStageOpacity = String(1 - inT);
          } else {
            const p = Math.min(1, (s - SHARE_PLAY_START) / SHARE_PLAY_LEN);
            shareApi.render(p, 1, true, needFallback);
            if (needFallback) nextStageOpacity = "0";
          }
        }

        if (stageEl) {
          stageEl.style.opacity = nextStageOpacity;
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
  const isHeroAway = scene.step > 0;

  return (
    <div ref={pgRef} className="pg" data-dir={scene.dir}>
      {/* Scroll anchor targets for nav & deep links */}
      <div
        id="how-it-works"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: HWS_PLAY_START,
          left: 0,
          height: 1,
          width: 1,
        }}
      />
      <div
        id="ai-stylist"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: AIS_PLAY_START,
          left: 0,
          height: 1,
          width: 1,
        }}
      />
      <div
        id="share-inspiration"
        aria-hidden="true"
        style={{
          position: "absolute",
          top: SHARE_PLAY_START,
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
              ref={stageRef}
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

          {/* Immersive Feature 01: How we style scrollytelling overlay */}
          <HowWeStyleOverlay ref={hwsOverlayRef} />

          {/* Immersive Feature 02: AI Stylist occasion prompt overlay */}
          <AiStylistOverlay ref={aisOverlayRef} />

          {/* Immersive Feature 03: Share Inspiration scrollytelling overlay */}
          <ShareInspirationOverlay ref={shareOverlayRef} />
        </div>
      </div>

      {/* Mobile Stacked Feature Sections (<= 900px) */}
      <div className="pg-mobile-features">
        <div className="pg-mobile-hws">
          <HowWeStyle />
        </div>
        <div className="pg-mobile-ais">
          <AiStylist />
        </div>
        <div className="pg-mobile-share">
          <ShareInspiration />
        </div>
      </div>
    </div>
  );
}
