"use client";

// Dev only: remount on every edit. The scroll loop below is set up once, so a
// tab left open would otherwise keep running the old timings.
// @refresh reset

import {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useCallback,
} from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { trackDownloadClick } from "@/lib/gtag";
import { useAuth } from "@/hooks/useAuth";
import { signOutUser } from "@/lib/auth";
import NavAccount, { startGoogleSignIn } from "./NavAccount";
import {
  useStepScroll,
  type ScrollStop,
} from "@/hooks/useStepScroll";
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
import ExploreStage, {
  defaultPick,
  EXPLORE_STEP_IN,
  EXPLORE_STEPS,
  ExploreFigure,
  ExploreOverlay,
  type ExploreOverlayHandle,
} from "./ExploreStage";
import HeroMobileStory, {
  HERO_BEATS,
  STORY_ACT_B,
  STORY_TOTAL_BEATS,
} from "./HeroMobileStory";
import { BROWSE_HREF, BROWSE_LABEL } from "@/lib/features";
import { AVATAR_LOOKS, type AvatarId, type FeatureFigure } from "@/lib/avatar-looks";
import { DATE_NIGHT, StylistFigure, useDecodedOccasion } from "./stylist-examples";
import { boxStyle, OUTFIT_READY, outfitReady, slotClip, slotX, slotY, watchDecode } from "./outfit-image";
import SectionRail from "./SectionRail";
import "./hero-v4.css";

type Gender = "w" | "m";
type LookKey =
  "errands" | "office" | "weekend" | "brunch" | "date" | "vacation";
type ScrollDir = "d" | "u";

type GarmentTag = {
  side: "L" | "R";
  top: number;
  dotX: number;
  item: string;
  brand: string;
  logo: string;
  /** Line length on the AI Stylist screen, when its short default lands the label on the figure. */
  aisLine?: number;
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
// AI Stylist beats inside the hold: header + left text are in at AIS_PLAY_START,
// then the garment tags, then the prompt bar + occasion list.
const AIS_TAGS_START = 2950;
const AIS_TAGS_END = 3150;
const AIS_PROMPT_START = 3300;
const AIS_PROMPT_END = 3500;
const AIS_EXIT_END = 3950;
const SHARE_ENTER = 3950;
const SHARE_PLAY_START = 4150;
const SHARE_PLAY_LEN = 3100;
const SHARE_HOLD_END = 7300;
const SHARE_EXIT_END = 7500;
const XP_ENTER = 7500;
const XP_PLAY_START = 7700;
/** Scroll per group of Explore cards. */
const XP_STEP = 760;
/** Where scroll step `i` of Explore rests, with its cards settled. */
const xpStop = (i: number) => XP_PLAY_START + XP_STEP * i + 730;
const XP_LAST_STOP = xpStop(EXPLORE_STEPS - 1);
/** Pinned travel of the whole scene; the page scrolls on to the FAQ after it. */
const SCENE_LEN = XP_LAST_STOP + 10;

// Desktop step-scroll: one scroll per beat. `at` is where the beat rests;
// `from`–`to` is the range where it is fully settled (from the overlay
// timelines in HowWeStyle / AiStylist / ShareInspiration).
const STEP_STOPS: ScrollStop[] = [
  { at: 0, from: 0, to: HWS_ENTER, featureEnd: true }, // hero
  { at: 1050, from: 1050, to: 1178 }, // How We Style: colour swatches
  { at: 1500, from: 1498, to: 1642 }, // How We Style: proportions
  { at: 2100, from: 2074, to: HWS_HOLD_END, featureEnd: true }, // How We Style: layering
  { at: AIS_PLAY_START, from: AIS_PLAY_START, to: 2950 }, // AI Stylist: text
  { at: 3225, from: 3150, to: 3300 }, // AI Stylist: tags
  { at: 3625, from: 3500, to: AIS_HOLD_END, featureEnd: true }, // AI Stylist: prompt + occasions
  { at: 4900, from: 4750, to: 5070, ms: 1400 }, // Share: every source, sharp
  { at: 6200, from: 6134, to: 6382, ms: 1500 }, // Share: share
  { at: 7150, from: 7033, to: SHARE_PLAY_START + SHARE_PLAY_LEN, featureEnd: true, ms: 1400 }, // Share: recreate + outfit change
  // Explore: the top row of cards, then the bottom row
  ...Array.from({ length: EXPLORE_STEPS }, (_, i) => ({
    at: xpStop(i),
    from: XP_PLAY_START + XP_STEP * (i + EXPLORE_STEP_IN),
    to: XP_PLAY_START + XP_STEP * (i + 1),
    featureEnd: i === EXPLORE_STEPS - 1,
    // the cards cross most of the screen, so they need longer than the small moves elsewhere
    ms: i === 0 ? 1900 : 1600,
    upMs: 2000,
  })),
];
/** Where each feature rests fully revealed, indexed by scene step (0 is the hero). */
const FEATURE_ENDS = STEP_STOPS.filter((stop) => stop.featureEnd).map((stop) => stop.at);
const STAGE_WIDTH = 1440;
const TAG_LINE_LENGTH = 60; // 80% shorter than ~300px
const TAG_GAP = 10;
const WIPE_EASE = "cubic-bezier(.77,0,.175,1)";
const WIPE_DURATION = 700;
const CTA_TEXT = "Download App";
const APPLE_PATH =
  "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";

/** Apple logo, sized in em so it scales with the button text. */
function AppleIcon() {
  return (
    <svg
      className="apl"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d={APPLE_PATH} fill="currentColor" />
    </svg>
  );
}
const DOWNLOAD_URL = "/download";
// Keep in sync with .hs .act .btn / .pg .ndl .btn in hero-v4.css
const HERO_CTA_FONT = 18;
const HERO_CTA_RADIUS = 30;
const NAV_CTA_FONT = 14;
const NAV_CTA_RADIUS = 24;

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
      src: "/hero-carousel/look_w_errands.webp",
      alt: "Burgundy faux-leather bomber jacket, cream ribbed knit top, dark wash wide-leg jeans, and black ankle boots",
      tags: [
        {
          side: "L",
          top: 358,
          dotX: 690,
          aisLine: TAG_LINE_LENGTH,
          item: "Leather bomber jacket",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
        {
          side: "R",
          top: 460,
          dotX: 745,
          aisLine: TAG_LINE_LENGTH,
          item: "Wide-leg jeans",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 563,
          dotX: 641,
          item: "Top-handle bag",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
      ],
    },
    {
      key: "office",
      label: "Office",
      src: "/hero-carousel/onboarding_ai_stylist_model_hero.webp",
      alt: "Tailored black coat, black turtleneck, plaid mini skirt, and knee-high leather boots",
      tags: [
        {
          side: "L",
          top: 402,
          dotX: 644,
          item: "Wool coat",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 473,
          dotX: 780,
          item: "Plaid skirt",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "L",
          top: 700,
          dotX: 708,
          item: "Leather boots",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "weekend",
      label: "Weekend",
      src: "/hero-carousel/look_w_weekend.webp",
      alt: "Blush sequin one-shoulder crop top, satin wrap maxi skirt with a leg slit, and a quilted top-handle bag",
      tags: [
        {
          side: "L",
          top: 358,
          dotX: 692,
          aisLine: TAG_LINE_LENGTH,
          item: "Sequin halter top",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 481,
          dotX: 752,
          aisLine: TAG_LINE_LENGTH,
          item: "Satin wrap skirt",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "R",
          top: 551,
          dotX: 789,
          item: "Quilted top-handle bag",
          brand: "Lululemon",
          logo: "/hero-carousel/paywall_lululemon_logo.png",
        },
      ],
    },
    {
      key: "brunch",
      label: "Brunch",
      src: "/hero-carousel/look_w_brunch.webp",
      alt: "Ivory tweed halter vest, wide-leg cream trousers, top-handle bag, and pointed pumps",
      tags: [
        {
          side: "L",
          top: 351,
          dotX: 698,
          item: "Tweed vest",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "R",
          top: 528,
          dotX: 800,
          item: "Wide-leg trousers",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 548,
          dotX: 629,
          item: "Top-handle bag",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "date",
      label: "Date night",
      src: "/hero-carousel/look_w_date_night.webp",
      alt: "Gold chainmail cami, black high-rise flare jeans, and black leather shoulder bag",
      tags: [
        {
          side: "L",
          top: 366,
          dotX: 680,
          item: "Chainmail cami",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "R",
          top: 588,
          dotX: 784,
          item: "Flare jeans",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 578,
          dotX: 621,
          item: "Shoulder bag",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "vacation",
      label: "Vacation",
      src: "/hero-carousel/look_w_vacation.webp",
      alt: "Cream crochet crop top, cuffed denim shorts, straw bucket hat, and flip-flops",
      tags: [
        {
          side: "L",
          top: 765,
          dotX: 655,
          item: "Flip-flops",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
        {
          side: "R",
          top: 341,
          dotX: 780,
          item: "Crochet top",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "L",
          top: 472,
          dotX: 656,
          item: "Denim shorts",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
      ],
    },
  ],
  m: [
    {
      key: "errands",
      label: "Errands",
      src: "/hero-carousel/look_m_errands.webp",
      alt: "Beige hooded puffer jacket, cream crew-neck sweater, cream tailored trousers, and white sneakers",
      tags: [
        {
          side: "L",
          top: 390,
          dotX: 660,
          aisLine: TAG_LINE_LENGTH,
          item: "Puffer jacket",
          brand: "Lululemon",
          logo: "/hero-carousel/paywall_lululemon_logo.png",
        },
        {
          side: "R",
          top: 600,
          dotX: 765,
          aisLine: TAG_LINE_LENGTH,
          item: "Tailored trousers",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 795,
          dotX: 705,
          aisLine: TAG_LINE_LENGTH,
          item: "White sneakers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "office",
      label: "Office",
      src: "/hero-carousel/look_m_office.webp",
      alt: "Black wool bomber jacket, cream knit sweater, pleated taupe trousers, and white sneakers",
      tags: [
        {
          side: "L",
          top: 390,
          dotX: 660,
          aisLine: TAG_LINE_LENGTH,
          item: "Wool bomber jacket",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 600,
          dotX: 760,
          aisLine: TAG_LINE_LENGTH,
          item: "Pleated trousers",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "L",
          top: 800,
          dotX: 705,
          aisLine: TAG_LINE_LENGTH,
          item: "White sneakers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
    {
      key: "date",
      label: "Date night",
      src: "/hero-carousel/paywall_men3_model.webp",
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
      src: "/hero-carousel/look_m_weekend.webp",
      alt: "Black leather moto jacket, white tee, light-wash straight jeans, and white sneakers",
      tags: [
        {
          side: "L",
          top: 380,
          dotX: 665,
          aisLine: TAG_LINE_LENGTH,
          item: "Leather jacket",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
        {
          side: "R",
          top: 600,
          dotX: 765,
          aisLine: TAG_LINE_LENGTH,
          item: "Light-wash jeans",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 790,
          dotX: 660,
          aisLine: TAG_LINE_LENGTH,
          item: "White sneakers",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
      ],
    },
    {
      key: "brunch",
      label: "Brunch",
      src: "/hero-carousel/look_m_brunch.webp",
      alt: "Open blue striped shirt over a white tee, white tailored trousers, and white sneakers",
      tags: [
        {
          side: "L",
          top: 406,
          dotX: 659,
          item: "Striped shirt",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "R",
          top: 558,
          dotX: 767,
          item: "Tailored trousers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
        {
          side: "L",
          top: 745,
          dotX: 661,
          item: "White sneakers",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
      ],
    },
    {
      key: "vacation",
      label: "Vacation",
      src: "/hero-carousel/look_m_vacation.webp",
      alt: "Navy camp-collar shirt, white drawstring shorts, and white leather sneakers",
      tags: [
        {
          side: "L",
          top: 396,
          dotX: 651,
          item: "Camp shirt",
          brand: "Mango",
          logo: "/hero-carousel/paywall_mango_logo.png",
        },
        {
          side: "R",
          top: 522,
          dotX: 767,
          item: "Drawstring shorts",
          brand: "Zara",
          logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
        },
        {
          side: "L",
          top: 740,
          dotX: 668,
          item: "Leather sneakers",
          brand: "H&M",
          logo: "/hero-carousel/paywall_hm_logo.png",
        },
      ],
    },
  ],
};

/** Fallback character shown through every feature section before the active look is known. */
const DEFAULT_LOOK: Record<Gender, LookKey> = { w: "office", m: "errands" };
const FEATURE_LOOK = LOOKS.w.find((look) => look.key === DEFAULT_LOOK.w)!;

/** An outfit's place in the 1440x900 frame (`.feat-model` is 190px down, 611px tall). */
const figureStyle = ({ box }: FeatureFigure) =>
  box && { top: 190 + box.top * 611, height: box.height * 611 };

/** Scroll range over which each section's outfit wipes in, top to bottom. */
const FIGURE_WIPES = [
  [HWS_HOLD_END, AIS_PLAY_START],
  // Share: only once the photo is sent, as the matching pieces arrive on the right
  [6300, 6850],
  [SHARE_HOLD_END, XP_PLAY_START],
] as const;

type TransitionState = {
  id: number;
  fromGender: Gender;
  fromLook: LookKey;
  toGender: Gender;
  toLook: LookKey;
} | null;

type SceneState = {
  step: number; // 0 = hero, 1 = how we style, 2 = ai stylist, 3 = share inspiration, 4 = explore
  dir: ScrollDir;
};

// Lightly damped spring (~2-3% overshoot) sampled into WAAPI keyframes
const spring = (t: number) =>
  1 - Math.exp(-7 * t) * (Math.cos(6 * t) + (7 / 6) * Math.sin(6 * t));

const springKeyframes = (
  from: Record<string, number>,
  to: Record<string, number>,
  n = 60,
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
  const [narrowNav, setNarrowNav] = useState(false);
  const [narrowActive, setNarrowActive] = useState<"ai" | "how" | "explore" | null>(null);
  // The nav slides away while scrolling down and returns on any scroll up.
  const [navHidden, setNavHidden] = useState(false);
  const navHoldUntilRef = useRef(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [gender, setGender] = useState<Gender>("w");
  const [activeLook, setActiveLook] = useState<LookKey>(DEFAULT_LOOK.w);
  const [toggleAnim, setToggleAnim] = useState<"toR" | "toL" | null>(null);
  // Explore's selected card, remembered per avatar
  const [explorePicks, setExplorePicks] = useState<Record<string, string>>({});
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
  const xpOverlayRef = useRef<ExploreOverlayHandle>(null);
  const featModelRef = useRef<HTMLImageElement>(null);
  const featFigureRefs = useRef<(HTMLElement | null)[]>([]);
  const scanRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<Record<string, HTMLImageElement | null>>({});

  // Refs for rAF scene loop (only call setState when step changes)
  const stepRef = useRef(-1);
  const dirRef = useRef<ScrollDir>("d");
  const dockedRef = useRef(false);
  const scaleRef = useRef(1);
  const resyncRef = useRef<(() => void) | null>(null);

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
      allowInterrupt = false,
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
    [cancelActiveAnims],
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
        [{ clipPath: "inset(0% 0 0 0)" }, { clipPath: "inset(100% 0 0 0)" }],
        { duration: WIPE_DURATION, easing: WIPE_EASE, fill: "forwards" },
      );
      anims.push(exitAnim);
    }

    const wipeAnim = toEl.animate(
      [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }],
      { duration: WIPE_DURATION, easing: WIPE_EASE, fill: "forwards" },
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
        { duration: WIPE_DURATION, easing: WIPE_EASE },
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

    // If the animation timeline stalls (throttled tab, emulator), onfinish never fires
    // and the incoming image would stay clipped away. A timer guarantees the swap lands.
    const safety = window.setTimeout(() => {
      if (seqRef.current !== currentId) return;
      activeAnimsRef.current = [];
      busyRef.current = false;
      setTransition(null);
    }, WIPE_DURATION + 400);

    return () => {
      window.clearTimeout(safety);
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
    [gender, activeLook, runWipe],
  );

  const handleGenderClick = useCallback(
    (nextGender: Gender) => {
      if (nextGender === gender) return;
      setToggleAnim(null);
      requestAnimationFrame(() => {
        setToggleAnim(nextGender === "m" ? "toR" : "toL");
      });
      runWipe(gender, activeLook, nextGender, DEFAULT_LOOK[nextGender], true);
    },
    [gender, activeLook, runWipe],
  );

  // The hero's look is the avatar every later section is about.
  const avatar = `${gender}-${activeLook}` as AvatarId;
  const avatarLooks = AVATAR_LOOKS[avatar];
  const explorePick = explorePicks[avatar] ?? defaultPick(gender, avatar);

  // The AI Stylist's occasion carries over from one avatar to the next.
  const [occasion, setOccasion] = useState(DATE_NIGHT);
  const shownOccasion = useDecodedOccasion(avatar, occasion);
  const stylist = { avatar, occasion, shown: shownOccasion, onChoose: setOccasion };

  const handleExplorePick = useCallback(
    (id: string) => setExplorePicks((prev) => ({ ...prev, [avatar]: id })),
    [avatar],
  );

  const stylistFigureRef = useCallback((el: HTMLDivElement | null) => {
    featFigureRefs.current[0] = el;
  }, []);

  const exploreFigureRef = useCallback((el: HTMLDivElement | null) => {
    featFigureRefs.current[2] = el;
  }, []);

  const handleCycleLook = useCallback(() => {
    const idx = LOOK_ORDER.findIndex((item) => item.key === activeLook);
    const next = LOOK_ORDER[(idx + 1) % LOOK_ORDER.length].key;
    runWipe(gender, activeLook, gender, next, false);
  }, [gender, activeLook, runWipe]);

  useStepScroll(pgRef, { stops: STEP_STOPS });

  // Keyboard and screen-reader focus. The feature sections live in the
  // pinned frame and only show at their own scroll position, so focus moving
  // into one that is off screen (Tab, Shift+Tab, a screen reader's cursor)
  // brings the scene to it. Their controls stay in the tab order at all times.
  useEffect(() => {
    const pg = pgRef.current;
    if (!pg) return;
    const zones = [
      { sel: ".hws-overlay", from: 2074, to: HWS_HOLD_END, at: 2100 },
      { sel: ".ais-overlay", from: 3500, to: AIS_HOLD_END, at: 3625 },
      { sel: ".shi-overlay", from: 7033, to: SHARE_PLAY_START + SHARE_PLAY_LEN, at: 7150 },
      { sel: ".xp-overlay", from: xpStop(0), to: SCENE_LEN, at: XP_LAST_STOP },
    ];
    const onFocusIn = (e: FocusEvent) => {
      if (window.innerWidth <= 1100 || !(e.target instanceof Element)) return;
      const target = e.target;
      const zone = zones.find((z) => target.closest(z.sel));
      if (!zone) return;
      const top = pg.getBoundingClientRect().top + window.scrollY;
      const s = window.scrollY - top;
      // an Explore card that has not arrived yet still needs the scroll
      if (s >= zone.from - 2 && s <= zone.to && !target.closest(".xp-item.off")) return;
      window.scrollTo({ top: top + zone.at, behavior: "instant" });
    };
    pg.addEventListener("focusin", onFocusIn);
    return () => pg.removeEventListener("focusin", onFocusIn);
  }, []);

  // The scene loop only runs on scroll; re-run it when the look/gender props the overlays render from change.
  useEffect(() => {
    resyncRef.current?.();
  }, [gender, activeLook, explorePick]);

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

    const isMobileViewport = () => window.innerWidth <= 1100;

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
        window.innerWidth / STAGE_WIDTH,
      );
      scaleRef.current = k;
      frm.style.transform = `translateX(-50%) scale(${k})`;
      const offset = Math.max(0, (window.innerHeight - H * k) / 2);
      frm.style.top = `${offset}px`;
      // The frame is centred vertically; lift the nav back to the top of the window.
      pg.style.setProperty("--nav-lift", `${offset / k}px`);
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
      const ghostLabel = document.createElement("span");
      ghostLabel.textContent = CTA_TEXT;
      const ghostIcon = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      ghostIcon.setAttribute("viewBox", "0 0 24 24");
      ghostIcon.setAttribute("class", "apl");
      ghostIcon.setAttribute("aria-hidden", "true");
      const ghostPath = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path",
      );
      ghostPath.setAttribute("d", APPLE_PATH);
      ghostPath.setAttribute("fill", "currentColor");
      ghostIcon.appendChild(ghostPath);
      ghost.append(ghostLabel, ghostIcon);
      Object.assign(ghost.style, {
        left: `${fromRect.left}px`,
        top: `${fromRect.top}px`,
        width: `${fromRect.width}px`,
        height: `${fromRect.height}px`,
        fontSize: `${(docking ? HERO_CTA_FONT : NAV_CTA_FONT) * k}px`,
        borderRadius: `${(docking ? HERO_CTA_RADIUS : NAV_CTA_RADIUS) * k}px`,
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
        },
      );

      // Text size and corner radius morph along with the flight so the swap
      // between the large hero pill and the compact nav pill has no pop.
      const ta = ghost.animate(
        [
          {
            fontSize: `${(docking ? HERO_CTA_FONT : NAV_CTA_FONT) * k}px`,
            borderRadius: `${(docking ? HERO_CTA_RADIUS : NAV_CTA_RADIUS) * k}px`,
          },
          {
            fontSize: `${(docking ? NAV_CTA_FONT : HERO_CTA_FONT) * k}px`,
            borderRadius: `${(docking ? NAV_CTA_RADIUS : HERO_CTA_RADIUS) * k}px`,
          },
        ],
        {
          duration: docking ? 700 : 600,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          fill: "forwards",
        },
      );

      dockAnims = [ga, wa, ta];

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

    // Document-space top of the pinned scene. Cached so a scroll frame never has to
    // read layout (the old per-frame getBoundingClientRect forced a reflow every frame).
    let pgDocTop = 0;
    let lastS = -1;
    const measure = () => {
      pgDocTop = pg.getBoundingClientRect().top + window.scrollY;
      lastS = -1;
    };

    // Crossing down from the desktop layout: drop what its scroll left behind. Phones
    // reuse the hero stage as their only model, so its inline fade would hide it.
    const leaveDesktop = () => {
      if (stageRef.current) stageRef.current.style.opacity = "";
      if (dockedRef.current) setDock(false);
      if (stepRef.current > 0) {
        stepRef.current = 0;
        setScene({ step: 0, dir: "u" });
      }
    };

    // Runs only when the page scrolls or resizes (rAF-coalesced), not on every frame.
    const sync = () => {
      rafId = 0;
      if (isMobileViewport()) {
        leaveDesktop();
      } else {
        const s = Math.max(0, window.scrollY - pgDocTop);
        if (s === lastS) return;
        lastS = s;
        let st = 0;
        if (s >= XP_ENTER) st = 4;
        else if (s >= SHARE_ENTER) st = 3;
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

        // Drive embedded How We Style overlay (step 1)
        const hwsApi = hwsOverlayRef.current;
        if (hwsApi) {
          if (s < HWS_ENTER || s >= HWS_EXIT_END) {
            hwsApi.render(s < HWS_ENTER ? 0 : 1, 0, false, false);
          } else if (s < HWS_PLAY_START) {
            const inT = (s - HWS_ENTER) / (HWS_PLAY_START - HWS_ENTER);
            hwsApi.render(0, inT, inT > 0.5, false);
          } else if (s <= HWS_HOLD_END) {
            const p = Math.min(1, (s - HWS_PLAY_START) / HWS_PLAY_LEN);
            hwsApi.render(p, 1, true, false);
          } else {
            const exitT = (s - HWS_HOLD_END) / (HWS_EXIT_END - HWS_HOLD_END);
            hwsApi.render(1, 1 - exitT, false, false);
          }
        }

        // Drive embedded AI Stylist overlay (step 2)
        const aisApi = aisOverlayRef.current;
        if (aisApi) {
          const beat = (a: number, b: number) =>
            Math.min(1, Math.max(0, (s - a) / (b - a)));
          const tagsT = beat(AIS_TAGS_START, AIS_TAGS_END);
          const promptT = beat(AIS_PROMPT_START, AIS_PROMPT_END);
          if (s < AIS_ENTER || s >= AIS_EXIT_END) {
            aisApi.render(0, false, 0, 0);
          } else if (s < AIS_PLAY_START) {
            const inT = (s - AIS_ENTER) / (AIS_PLAY_START - AIS_ENTER);
            aisApi.render(inT, inT > 0.5, 0, 0);
          } else if (s <= AIS_HOLD_END) {
            aisApi.render(1, true, tagsT, promptT);
          } else {
            const exitT = (s - AIS_HOLD_END) / (AIS_EXIT_END - AIS_HOLD_END);
            aisApi.render(1 - exitT, false, 1, 1);
          }
        }

        // Drive embedded Share Inspiration overlay (step 3)
        const shareApi = shareOverlayRef.current;
        if (shareApi) {
          if (s < SHARE_ENTER) {
            shareApi.render(0, 0, false, false);
          } else if (s < SHARE_PLAY_START) {
            const inT = (s - SHARE_ENTER) / (SHARE_PLAY_START - SHARE_ENTER);
            shareApi.render(0, inT, inT > 0.5, false);
          } else if (s <= SHARE_HOLD_END) {
            const p = Math.min(1, (s - SHARE_PLAY_START) / SHARE_PLAY_LEN);
            shareApi.render(p, 1, true, false);
          } else {
            const exitT = Math.min(
              1,
              (s - SHARE_HOLD_END) / (SHARE_EXIT_END - SHARE_HOLD_END),
            );
            shareApi.render(1, 1 - exitT, false, false);
          }
        }

        // Drive embedded Explore overlay (step 4, holds into the FAQ unpin)
        const xpApi = xpOverlayRef.current;
        if (xpApi) {
          const inT = (s - XP_ENTER) / (XP_PLAY_START - XP_ENTER);
          // From the last stop on, every card is in: none may still be arriving
          // while the page scrolls on to the FAQ.
          const steps =
            s >= XP_LAST_STOP - 2 ? Infinity : (s - XP_PLAY_START) / XP_STEP;
          xpApi.render(steps, inT, inT > 0.5);
        }

        // One character through every feature: the look active in the hero stage
        // fades in over the stage as How We Style enters and stays in place.
        // Later sections wipe their outfit over it, top to bottom, in the same spot.
        const featT = Math.min(
          1,
          Math.max(0, (s - HWS_ENTER) / (HWS_PLAY_START - HWS_ENTER)),
        );
        const stageEl = stageRef.current;
        if (stageEl) {
          stageEl.style.opacity = featT > 0 ? String(1 - featT) : "";
        }
        if (featModelRef.current) {
          featModelRef.current.style.opacity = String(featT);
        }
        const reduceMotion = prefersReducedMotion();
        // Back to front: each figure is cut away by the next one that exists.
        let cut = 0;
        for (let i = FIGURE_WIPES.length - 1; i >= -1; i--) {
          const el = i < 0 ? featModelRef.current : featFigureRefs.current[i];
          if (!el) continue;
          let shown = 1;
          if (i >= 0) {
            const [a, b] = FIGURE_WIPES[i];
            shown = Math.min(1, Math.max(0, (s - a) / (b - a)));
            if (reduceMotion) shown = Math.round(shown);
            // an outfit still loading leaves the one before it in place
            if (!outfitReady(el)) shown = 0;
          }
          el.style.visibility = shown > 0 && cut < 1 ? "visible" : "hidden";
          el.style.clipPath = slotClip(el, cut, shown);
          cut = Math.max(cut, shown);
        }

        if (!dockedRef.current && s > H * 0.5) {
          setDock(true);
        } else if (dockedRef.current && s < H * 0.5 - 40) {
          setDock(false);
        }
      }
    };

    const ask = () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    };
    // Overlays re-render with a new look/gender: repaint them at the current scroll.
    resyncRef.current = () => {
      lastS = -1;
      ask();
    };
    const onResize = () => {
      fit();
      measure();
      ask();
    };

    fit();
    measure();
    initDock();
    sync();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", onResize);
    // Fonts/images above the scene can shift it once they land.
    window.addEventListener("load", onResize);
    // an outfit that decodes after its scroll position was painted
    const onOutfit = () => resyncRef.current?.();
    pg.addEventListener(OUTFIT_READY, onOutfit);

    return () => {
      pg.removeEventListener(OUTFIT_READY, onOutfit);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("load", onResize);
      resyncRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      cleanupGhost();
    };
  }, []);

  // Custom 1:1 native-speed cursor inside the hero section (desktop fine pointer only)
  useEffect(() => {
    const sec = secRef.current;
    const cur = curRef.current;
    if (!sec || !cur) return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    // The custom cursor is a high-end-device extra (see the device tier script in app/layout.tsx);
    // the CSS only hides the native cursor on that tier, so skip the listeners elsewhere.
    if (
      !finePointer ||
      prefersReducedMotion() ||
      document.documentElement.dataset.perf !== "high"
    )
      return;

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

  // Narrow widths: the sections are stacked, so find the one just under the sticky nav.
  useEffect(() => {
    const pg = pgRef.current;
    if (!pg) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const narrow = window.innerWidth <= 1100;
      setNarrowNav(narrow);
      if (!narrow) return;

      const navH = navRef.current?.offsetHeight ?? 64;
      const pgTop = pg.getBoundingClientRect().top;

      // Pinned phone story: the whole .pg is the scroll track. Anchors land where each act begins.
      const story = pg.querySelector<HTMLElement>(".pg-mobile-story");
      const pin = pg.querySelector<HTMLElement>(".pin");
      if (story && pin && getComputedStyle(story).display !== "none") {
        const span = Math.max(1, pg.offsetHeight - pin.offsetHeight);
        for (const [id, b] of [
          ["how-it-works", STORY_ACT_B.how],
          ["ai-stylist", STORY_ACT_B.ai],
          ["share-inspiration", STORY_ACT_B.share],
          ["explore-outfit-ideas", STORY_ACT_B.explore],
        ] as const) {
          const anchor = document.getElementById(id);
          if (!anchor) continue;
          const top = Math.round(((HERO_BEATS + b) / STORY_TOTAL_BEATS) * span);
          anchor.style.setProperty("--anchor-mobile", `${top}px`);
        }
        const pgRect = pg.getBoundingClientRect();
        const nowB = (-pgRect.top / span) * STORY_TOTAL_BEATS - HERO_BEATS;
        const pinned = pgRect.top <= 0 && pgRect.bottom > window.innerHeight * 0.5;
        setNarrowActive(pinned ? (nowB < 3 ? (nowB > -0.5 ? "how" : null) : nowB < 6 ? "ai" : nowB < 9 ? null : "explore") : null);
        return;
      }

      // Stacked layout: point each anchor at its real section, just under the sticky nav.
      for (const [id, sel] of [
        ["how-it-works", ".pg-mobile-hws"],
        ["ai-stylist", ".pg-mobile-ais"],
        ["share-inspiration", ".pg-mobile-share"],
        ["explore-outfit-ideas", ".pg-mobile-explore"],
      ] as const) {
        const anchor = document.getElementById(id);
        const sec = pg.querySelector(sel);
        if (!anchor || !sec) continue;
        const top = Math.max(0, Math.round(sec.getBoundingClientRect().top - pgTop - navH));
        anchor.style.setProperty("--anchor-mobile", `${top}px`);
      }
      const probe = 140;
      const inView = (sel: string) => {
        const el = pg.querySelector(sel);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= probe && r.bottom > probe;
      };
      setNarrowActive(
        inView(".pg-mobile-hws") ? "how" : inView(".pg-mobile-ais") ? "ai" : inView(".pg-mobile-explore") ? "explore" : null,
      );
    };
    const onChange = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    // Arrived with #how-it-works (e.g. from another page): the anchor has only just moved, so go again.
    const hash = window.location.hash.slice(1);
    if (window.innerWidth <= 1100 && hash) {
      requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
    }
    // Hide on scroll down / show on scroll up. Jumps from a nav link or a #hash arrival are held.
    let lastY = window.scrollY;
    navHoldUntilRef.current = performance.now() + 1200;
    const onNavScroll = () => {
      const y = window.scrollY;
      // Desktop keeps it for the whole first step, while the download button docks into it.
      const keepUntil = window.innerWidth > 1100 ? 1100 : 80;
      // ...and it stays up through Explore, whose header leaves room for it.
      const onExplore = window.innerWidth > 1100 && stepRef.current === 4;
      if (onExplore || y <= keepUntil || performance.now() < navHoldUntilRef.current) {
        setNavHidden(false);
        lastY = y;
      } else if (Math.abs(y - lastY) > 6) {
        setNavHidden(y > lastY);
        lastY = y;
      }
    };
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("scroll", onNavScroll, { passive: true });
    window.addEventListener("resize", onChange);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("scroll", onNavScroll);
      window.removeEventListener("resize", onChange);
    };
  }, []);

  // Phone menu: closes on scroll, resize, Escape or a tap outside the nav.
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) close();
    };
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const isSignedIn = !authLoading && !!user && !user.isAnonymous;

  // a link jump scrolls a long way: keep the nav (and its underline) on screen
  const holdNav = () => {
    navHoldUntilRef.current = performance.now() + 1500;
    setNavHidden(false);
  };

  const jumpToSection = (step: number) => {
    const pg = pgRef.current;
    if (!pg) return;
    holdNav();
    const top = pg.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + FEATURE_ENDS[step], behavior: "instant" });
  };

  const currentGenderLooks = LOOKS[gender];
  // The feature sections mirror whichever look is active in the hero stage.
  const heroLook =
    currentGenderLooks.find((look) => look.key === activeLook) ??
    FEATURE_LOOK;
  const shareFigure: FeatureFigure | undefined = avatarLooks?.share;
  const isHeroAway = scene.step > 0;
  // Which nav link matches the section on screen: desktop reads the pinned scene,
  // narrow widths read the stacked sections.
  const activeLink: "ai" | "how" | "explore" | null = narrowNav
    ? narrowActive
    : scene.step === 1
      ? "how"
      : scene.step === 2
        ? "ai"
        : scene.step === 4
          ? "explore"
          : null;

  return (
    <div
      ref={pgRef}
      className="pg"
      data-dir={scene.dir}
      style={{
        ["--ms-beats" as string]: STORY_TOTAL_BEATS,
        ["--scene-len" as string]: `${SCENE_LEN}px`,
      }}
    >
      {/* Scroll anchor targets for nav & deep links. Desktop: the step-scroll
          stop where each feature starts. Mobile: unchanged positions. */}
      <div
        id="how-it-works"
        className="scroll-anchor"
        aria-hidden="true"
        style={{
          ["--anchor-desktop" as string]: `${1050}px`,
          ["--anchor-mobile" as string]: `${HWS_PLAY_START}px`,
        }}
      />
      <div
        id="ai-stylist"
        className="scroll-anchor"
        aria-hidden="true"
        style={{
          ["--anchor-desktop" as string]: `${AIS_PLAY_START}px`,
          ["--anchor-mobile" as string]: `${AIS_PLAY_START}px`,
        }}
      />
      <div
        id="share-inspiration"
        className="scroll-anchor"
        aria-hidden="true"
        style={{
          ["--anchor-desktop" as string]: `${4900}px`,
          ["--anchor-mobile" as string]: `${SHARE_PLAY_START}px`,
        }}
      />
      <div
        id="explore-outfit-ideas"
        className="scroll-anchor"
        aria-hidden="true"
        style={{
          ["--anchor-desktop" as string]: `${XP_LAST_STOP}px`,
          ["--anchor-mobile" as string]: `${XP_PLAY_START}px`,
        }}
      />

      <div className="pin">
        <div ref={frameRef} className="frame">
          {/* Morphing Top Navigation (Nav B -> Scrolled Floating Pill) */}
          <nav
            ref={navRef}
            className={`nav${navHidden ? " nav-hidden" : ""}${menuOpen ? " menu-open" : ""}`}
            aria-label="Main navigation"
          >
            <Link className="wm" href="/">
              Slidez
            </Link>

            <div
              id="hero-menu"
              className="links"
              onClick={() => {
                setMenuOpen(false);
                holdNav();
              }}
            >
              <Link
                href={BROWSE_HREF}
                aria-current={activeLink === "explore" ? "location" : undefined}
              >
                {BROWSE_LABEL}
              </Link>
              <Link
                href="/ai-stylist"
                aria-current={activeLink === "ai" ? "location" : undefined}
              >
                AI Stylist
              </Link>
              <a
                href="#how-it-works"
                aria-current={activeLink === "how" ? "location" : undefined}
              >
                How it works
              </a>
              <Link href="/blog">Blogs</Link>
              {!authLoading && (
                <button
                  type="button"
                  className="menu-account"
                  onClick={() => {
                    if (isSignedIn) void signOutUser();
                    else void startGoogleSignIn();
                  }}
                >
                  {isSignedIn ? "Sign out" : "Sign in with Google"}
                </button>
              )}
            </div>

            <div ref={rgRef} className="r rg glass">
              <NavAccount buttonClassName="signin" />
              <div ref={ndlRef} className="ndl">
                <a
                  ref={nbRef}
                  className="btn"
                  href={DOWNLOAD_URL}
                  onClick={trackDownloadClick}
                  data-track="nav_download_app_clicked"
                >
                  {CTA_TEXT}
                  <AppleIcon />
                </a>
              </div>
            </div>

            <button
              type="button"
              className="burger glass"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="hero-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </nav>

          <SectionRail step={scene.step} onJump={jumpToSection} />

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
                  const isInitialLcp = g === "w" && look.key === DEFAULT_LOOK.w;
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
                }),
              )}

              {/* Phones and tablets: later sections' outfits, wiped in by HeroMobileStory */}
              <StylistFigure
                avatar={avatar}
                shown={shownOccasion}
                className="story-fig"
                act={1}
                lazy
              />
              {shareFigure && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={shareFigure.src}
                  ref={watchDecode}
                  className="story-fig"
                  data-act={2}
                  data-box-top={shareFigure.box?.top}
                  data-box-height={shareFigure.box?.height}
                  style={boxStyle(shareFigure.box)}
                  src={shareFigure.src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                />
              )}
              <ExploreFigure
                gender={gender}
                avatar={avatar}
                pick={explorePick}
                className="story-fig"
                act={3}
                lazy
              />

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
                        const dotX = slotX(tag.dotX);
                        const top = slotY(tag.top);
                        const lineLeft = isRight
                          ? dotX
                          : dotX - TAG_LINE_LENGTH;
                        const tagPosStyle = isRight
                          ? {
                              left: dotX + TAG_LINE_LENGTH + TAG_GAP,
                              top,
                              transform: "translateY(-50%)",
                            }
                          : {
                              right:
                                STAGE_WIDTH -
                                (dotX - TAG_LINE_LENGTH - TAG_GAP),
                              top,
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
                                top,
                                width: TAG_LINE_LENGTH,
                                transform: "translateY(-50%)",
                              }}
                            />
                            <div
                              className={`tarrow ${tag.side}`}
                              style={{
                                left: isRight ? dotX + 3 : dotX - 3,
                                top,
                              }}
                            />
                            <div
                              className="dot"
                              style={{ left: dotX, top: top }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  );
                }),
              )}
            </div>

            {/* Right-side Look Selector with Hover Peek Previews */}
            <div className="looks" role="group" aria-label="Choose an occasion">
              {LOOK_ORDER.map(({ key, label }) => {
                const isOn = activeLook === key;
                const peekAsset = currentGenderLooks.find(
                  (item) => item.key === key,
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
                Your AI
                <br />
                Fashion Stylist
              </h1>
              <h2>
                Tell us what you&rsquo;re dressing for. Get a complete outfit
                with pieces you can shop.
              </h2>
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
                <AppleIcon />
              </a>
            </div>

            {/* Custom 1:1 Native-Speed Cursor */}
            <div ref={curRef} className="cur" aria-hidden="true">
              <span>Next look</span>
            </div>
          </section>

          {/* The one character shown through all features, in the same slot as the
              stage: the hero's active look, then each section's own outfit (see `sync`). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={featModelRef}
            className="feat-model"
            src={heroLook.src}
            alt=""
            aria-hidden="true"
            decoding="async"
          />

          <StylistFigure
            ref={stylistFigureRef}
            avatar={avatar}
            shown={shownOccasion}
            className="feat-model feat-outfit"
          />
          {shareFigure && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={shareFigure.src}
              ref={(el) => {
                if (!el) return;
                featFigureRefs.current[1] = el;
                const unwatch = watchDecode(el);
                return () => {
                  unwatch();
                  featFigureRefs.current[1] = null;
                };
              }}
              className="feat-model feat-outfit"
              data-box-top={shareFigure.box?.top}
              data-box-height={shareFigure.box?.height}
              style={figureStyle(shareFigure)}
              src={shareFigure.src}
              alt=""
              aria-hidden="true"
              fetchPriority="low"
              decoding="async"
            />
          )}
          <ExploreFigure
            ref={exploreFigureRef}
            gender={gender}
            avatar={avatar}
            pick={explorePick}
            className="feat-model feat-outfit"
          />

          {/* Immersive Feature 01: How we style scrollytelling overlay */}
          <HowWeStyleOverlay
            ref={hwsOverlayRef}
            lookId={`${gender}-${activeLook}`}
          />

          {/* Immersive Feature 02: AI Stylist occasion prompt overlay */}
          <AiStylistOverlay ref={aisOverlayRef} {...stylist} />

          {/* Immersive Feature 03: Share Inspiration scrollytelling overlay */}
          <ShareInspirationOverlay ref={shareOverlayRef} gender={gender} avatar={avatar} />

          {/* Immersive Feature 04: Explore overlay */}
          <ExploreOverlay
            ref={xpOverlayRef}
            gender={gender}
            avatar={avatar}
            pick={explorePick}
            onPick={handleExplorePick}
          />

          {/* Phones and tablets: the hero's own character stays pinned; features animate around it on scroll */}
          <HeroMobileStory
            gender={gender}
            lookId={`${gender}-${activeLook}`}
            occasion={occasion}
            shown={shownOccasion}
            onChoose={setOccasion}
            explorePick={explorePick}
            onExplorePick={handleExplorePick}
          />
        </div>
      </div>

      {/* Stacked feature sections: the reduced-motion fallback on phones and tablets */}
      <div className="pg-mobile-features">
        <div className="pg-mobile-hws">
          {/* remounted per avatar: a lazy image with a swapped source keeps showing the old picture */}
          <HowWeStyle key={avatar} figure={heroLook} lookId={avatar} />
        </div>
        <div className="pg-mobile-ais">
          <AiStylist {...stylist} />
        </div>
        <div className="pg-mobile-share">
          <ShareInspiration key={avatar} gender={gender} avatar={avatar} figure={avatarLooks?.share ?? heroLook} />
        </div>
        <div className="pg-mobile-explore">
          <ExploreStage
            gender={gender}
            avatar={avatar}
            pick={explorePick}
            onPick={handleExplorePick}
          />
        </div>
      </div>
    </div>
  );
}
