"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Sparkles, ArrowRight, ArrowUp, ArrowUpRight, Check, X, Upload } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import ModelSwiper from "./ModelSwiper";
import {
  analyzeClothingImageCallable,
  analyzeOutfitIntentCallable,
  detectPersonGenderCallable,
  ensureAnonymousUserId,
  executeMultiItemTryOnCallable,
  fetchOutfitProductsCallable,
  fetchImageBase64,
  generateStylistComplimentCallable,
  generateStylistClosingCallable,
  setupPersonPhoto,
} from "@/lib/slidezCallableFunctions";
import { WtwLoading, WtwResult, type WtwFlowScreen } from "@/components/features/ai-stylist/wtw";
import {
  FALLBACK_CLOSING,
  FALLBACK_COMPLIMENT,
  FALLBACK_MEGA,
} from "@/components/features/ai-stylist/wtw/info-screen-timeline";
import { inferBrandFromLink } from "@/components/features/ai-stylist/wtw/wtw-utils";
import {
  WTW_SCREEN_TRANSITION,
  WTW_SCREEN_VARIANTS,
} from "@/components/features/ai-stylist/wtw/wtw-motion";
import {
  WTW_PICKER_MODELS,
  DEFAULT_WTW_MAN_SRC,
  DEFAULT_WTW_WOMAN_SRC,
} from "@/lib/preset-models";
import { useAuth } from "@/hooks/useAuth";
import { linkAnonymousWithGoogle } from "@/lib/auth";
import { trackWebEvent, webDevice } from "@/lib/webAnalytics";
import { auth, firestoreDb } from "@/lib/firebaseClient";
import { addDoc, arrayUnion, collection, doc, increment, serverTimestamp, setDoc } from "firebase/firestore";
import AuthGate from "@/components/features/ai-stylist/AuthGate";
import HeroStage from "@/components/features/ai-stylist/HeroStage";
import {
  STAGE_MODELS,
  STAGE_UPLOAD_ID,
  type StageModel,
} from "@/lib/stylist-hero-models";

/* ── Typewriter ───────────────────────────────────────────────── */

const DEFAULT_PROMPTS = [
  "Dinner in SoHo, smart casual...",
  "Black dress for dinner date...",
  "Casual office look for Friday...",
  "Beach vacation, keep it chic...",
  "Winter party outfit...",
  "Something cozy for the weekend...",
  "Date night, effortlessly minimal...",
];

function useTypewriter(active: boolean, prompts: string[]) {
  const [displayed, setDisplayed] = useState("");
  const promptIdx = useRef(0);
  const charIdx = useRef(0);
  const deleting = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tick = useCallback(function tick() {
    const current = prompts[promptIdx.current % prompts.length];
    if (!deleting.current) {
      charIdx.current += 1;
      setDisplayed(current.slice(0, charIdx.current));
      if (charIdx.current === current.length) {
        deleting.current = true;
        timer.current = setTimeout(tick, 2000);
        return;
      }
      timer.current = setTimeout(tick, 60);
    } else {
      charIdx.current -= 1;
      setDisplayed(current.slice(0, charIdx.current));
      if (charIdx.current === 0) {
        deleting.current = false;
        promptIdx.current = (promptIdx.current + 1) % prompts.length;
        timer.current = setTimeout(tick, 400);
        return;
      }
      timer.current = setTimeout(tick, 35);
    }
  }, [prompts]);

  useEffect(() => {
    if (!active) return;
    timer.current = setTimeout(tick, 800);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [active, tick]);

  return displayed;
}

/* ── Data ─────────────────────────────────────────────────────── */

const DEFAULT_CHIPS = ["Office", "Travel", "Night Out", "Weekend", "Casual", "Party"];

type ChipOutfit = {
  name: string;
  top: string;
  bottom: string;
  shoes: string;
  accessories: string;
};

/* ── Women's chip outfits ─────────────────────────────────────── */
const CHIP_OUTFITS_WOMEN: Record<string, ChipOutfit[]> = {
  Casual: [
    {
      name: "Effortless Everyday",
      top: "White oversized shirt",
      bottom: "Black straight jeans",
      shoes: "White sneakers",
      accessories: "Minimal gold necklace",
    },
    {
      name: "Relaxed Weekend",
      top: "Grey cropped hoodie",
      bottom: "Wide-leg cargo pants",
      shoes: "Clean low-top sneakers",
      accessories: "Baseball cap, simple ring",
    },
    {
      name: "Easy Layered Look",
      top: "Striped long-sleeve tee",
      bottom: "Relaxed mom jeans",
      shoes: "Canvas slip-ons",
      accessories: "Tortoiseshell sunglasses",
    },
  ],
  Office: [
    {
      name: "Modern Professional",
      top: "Fitted white button-down",
      bottom: "Tailored charcoal trousers",
      shoes: "Pointed-toe kitten heels",
      accessories: "Delicate chain necklace, structured tote",
    },
    {
      name: "Polished Softness",
      top: "Ivory silk blouse",
      bottom: "A-line midi skirt",
      shoes: "Block-heel loafers",
      accessories: "Pearl studs, leather belt",
    },
    {
      name: "Sharp & Minimal",
      top: "Blazer over fitted turtleneck",
      bottom: "Wide-leg dress pants",
      shoes: "Chelsea boots",
      accessories: "Minimal watch, simple ring",
    },
  ],
  "Date Night": [
    {
      name: "Effortless Romance",
      top: "Off-shoulder crop top",
      bottom: "Satin midi skirt",
      shoes: "Strappy heeled sandals",
      accessories: "Gold hoops, small clutch",
    },
    {
      name: "Sleek & Sultry",
      top: "Fitted bodysuit",
      bottom: "High-waist leather-look trousers",
      shoes: "Pointed mules",
      accessories: "Layered necklaces, mini shoulder bag",
    },
    {
      name: "Understated Chic",
      top: "Wrap silk blouse",
      bottom: "Tailored wide-leg pants",
      shoes: "Block-heel ankle boots",
      accessories: "Delicate bracelet, small evening bag",
    },
  ],
  Winter: [
    {
      name: "Cosy & Considered",
      top: "Chunky knit sweater",
      bottom: "Straight-leg jeans",
      shoes: "Knee-high leather boots",
      accessories: "Cashmere scarf, minimal studs",
    },
    {
      name: "Layered Editorial",
      top: "Wool oversized coat over turtleneck",
      bottom: "Slim trousers",
      shoes: "Ankle boots",
      accessories: "Leather gloves, structured tote",
    },
    {
      name: "Textured & Warm",
      top: "Ribbed mock-neck top",
      bottom: "Plaid midi skirt",
      shoes: "Lug-sole loafers",
      accessories: "Cosy beret, gold rings",
    },
  ],
  Party: [
    {
      name: "Night Out Glam",
      top: "Sequin slip tank",
      bottom: "Tailored mini skirt",
      shoes: "Strappy heeled boots",
      accessories: "Drop earrings, mini bag",
    },
    {
      name: "Bold Statement",
      top: "Cut-out bodysuit",
      bottom: "High-waist flared pants",
      shoes: "Platform heels",
      accessories: "Layered chains, small clutch",
    },
    {
      name: "Metallic Moment",
      top: "Fitted metallic top",
      bottom: "Draped midi skirt",
      shoes: "Strappy block heels",
      accessories: "Statement earrings, wristlet bag",
    },
  ],
  Vacation: [
    {
      name: "Resort Chic",
      top: "Linen crop top",
      bottom: "Wide-leg linen trousers",
      shoes: "Leather flat sandals",
      accessories: "Shell necklace, straw hat",
    },
    {
      name: "Beachy Easy",
      top: "Floral wrap top",
      bottom: "Flowy midi skirt",
      shoes: "Espadrille wedges",
      accessories: "Layered anklets, canvas tote",
    },
    {
      name: "Sun-Ready Look",
      top: "Breezy oversized button-down",
      bottom: "Denim cutoff shorts",
      shoes: "Slip-on sneakers",
      accessories: "Woven bucket hat, oversized sunglasses",
    },
  ],
  Beach: [
    {
      name: "Sun & Sand",
      top: "Breezy linen shirt (open)",
      bottom: "High-waist bikini bottoms",
      shoes: "Leather slide sandals",
      accessories: "Straw hat, shell necklace",
    },
    {
      name: "Resort Easy",
      top: "Crochet cover-up top",
      bottom: "Flowy wrap skirt",
      shoes: "Flat raffia sandals",
      accessories: "Oversized sunglasses, canvas tote",
    },
    {
      name: "Beach Chic",
      top: "Striped linen crop top",
      bottom: "Wide-leg linen trousers",
      shoes: "Espadrille wedges",
      accessories: "Gold anklet, woven clutch",
    },
  ],
};

/* ── Men's chip outfits ───────────────────────────────────────── */
const CHIP_OUTFITS_MEN: Record<string, ChipOutfit[]> = {
  Casual: [
    {
      name: "Clean & Easy",
      top: "White fitted crew-neck tee",
      bottom: "Slim straight dark jeans",
      shoes: "White leather sneakers",
      accessories: "Minimal watch, simple bracelet",
    },
    {
      name: "Relaxed Streetwear",
      top: "Oversized graphic hoodie",
      bottom: "Tapered cargo joggers",
      shoes: "Chunky low-top sneakers",
      accessories: "Cap, small crossbody bag",
    },
    {
      name: "Weekend Layered",
      top: "Grey crewneck sweatshirt over white tee",
      bottom: "Relaxed chinos",
      shoes: "Canvas low-tops",
      accessories: "Tortoiseshell sunglasses",
    },
  ],
  Office: [
    {
      name: "Sharp Professional",
      top: "Fitted white Oxford shirt",
      bottom: "Tailored navy trousers",
      shoes: "Leather derby shoes",
      accessories: "Leather belt, minimal watch",
    },
    {
      name: "Modern Business Casual",
      top: "Merino polo",
      bottom: "Slim chinos",
      shoes: "Suede loafers",
      accessories: "Minimalist watch, leather card holder",
    },
    {
      name: "Blazer Look",
      top: "Unstructured blazer over crew-neck tee",
      bottom: "Tailored slim trousers",
      shoes: "Chelsea boots",
      accessories: "Pocket square, simple ring",
    },
  ],
  "Date Night": [
    {
      name: "Effortlessly Sharp",
      top: "Black fitted turtleneck",
      bottom: "Tailored dark trousers",
      shoes: "Leather Chelsea boots",
      accessories: "Minimal watch, subtle cologne",
    },
    {
      name: "Smart Casual",
      top: "Open-collar linen shirt",
      bottom: "Slim dark jeans",
      shoes: "Suede loafers",
      accessories: "Leather bracelet, watch",
    },
    {
      name: "Elevated Look",
      top: "Fitted blazer over white tee",
      bottom: "Black slim trousers",
      shoes: "Pointed-toe leather shoes",
      accessories: "Silver ring, minimal clutch bag",
    },
  ],
  Winter: [
    {
      name: "Cosy Classic",
      top: "Chunky cable-knit sweater over collared shirt",
      bottom: "Dark straight jeans",
      shoes: "Leather lace-up boots",
      accessories: "Wool scarf, leather gloves",
    },
    {
      name: "Layered Sharp",
      top: "Wool overcoat over turtleneck",
      bottom: "Slim tailored trousers",
      shoes: "Suede Chelsea boots",
      accessories: "Beanie, minimal watch",
    },
    {
      name: "Textured Warmth",
      top: "Shearling bomber jacket over henley",
      bottom: "Relaxed cargo trousers",
      shoes: "Lug-sole boots",
      accessories: "Knit beanie, simple ring",
    },
  ],
  Party: [
    {
      name: "Night Out Edge",
      top: "Satin shirt (partially unbuttoned)",
      bottom: "Black slim trousers",
      shoes: "Leather Chelsea boots",
      accessories: "Chain necklace, minimal ring",
    },
    {
      name: "Bold Statement",
      top: "Graphic oversized shirt (tucked)",
      bottom: "Wide-leg tailored pants",
      shoes: "Platform leather boots",
      accessories: "Layered chains, leather band watch",
    },
    {
      name: "Sharp & Minimal",
      top: "Black fitted blazer over black tee",
      bottom: "Black slim trousers",
      shoes: "Pointed leather shoes",
      accessories: "Silver watch, subtle ring",
    },
  ],
  Vacation: [
    {
      name: "Resort Easy",
      top: "Linen short-sleeve shirt (open)",
      bottom: "Linen drawstring trousers",
      shoes: "Leather sandals",
      accessories: "Straw hat, woven bracelet",
    },
    {
      name: "Tropical Casual",
      top: "Printed camp collar shirt",
      bottom: "Tailored swim shorts",
      shoes: "Slip-on sneakers",
      accessories: "Aviator sunglasses, canvas tote",
    },
    {
      name: "Clean & Light",
      top: "White crew-neck tee",
      bottom: "Relaxed linen shorts",
      shoes: "White leather sandals",
      accessories: "Bucket hat, minimal watch",
    },
  ],
  Beach: [
    {
      name: "Shore Ready",
      top: "Linen shirt (open) over bare chest",
      bottom: "Tailored swim shorts",
      shoes: "Leather flip flops",
      accessories: "Woven hat, shell bracelet",
    },
    {
      name: "Casual Cool",
      top: "Relaxed terry cloth polo",
      bottom: "Board shorts",
      shoes: "Suede slide sandals",
      accessories: "Aviator sunglasses, canvas bag",
    },
    {
      name: "Beach Chic",
      top: "Striped oversized linen tee",
      bottom: "Linen drawstring shorts",
      shoes: "Leather sandals",
      accessories: "Straw hat, woven bracelet",
    },
  ],
};

/* ── Emoji map for chips ──────────────────────────────────────── */
const CHIP_EMOJI: Record<string, string> = {
  Casual:       "👟",
  Office:       "💼",
  "Date Night": "🌙",
  Winter:       "❄️",
  Party:        "🎉",
  Vacation:     "🌴",
  Beach:        "🏖️",
};

/* ── Readymade prompts for chips ──────────────────────────────── */
const CHIP_PROMPTS: Record<string, string> = {
  Office:       "Going to the office, modern business casual look",
  Travel:       "Comfortable and stylish travel outfit",
  "Night Out":  "Going on a night out, stylish and confident",
  Weekend:      "Relaxed weekend outfit, effortless and chic",
  Everyday:     "Effortless everyday casual look",
  Work:         "Going to work, sharp business casual look",
  "Date night": "Going on a date night, stylish and romantic",
  Wedding:      "Wedding guest attire, polished and tasteful",
  Vacation:     "Going on a vacation, resort chic and relaxed",
  Casual:       "Going out for a casual day with friends",
  "Date Night": "Going on a date night, make it stylish and special",
  Winter:       "Winter outfit, cosy and warm but still stylish",
  Party:        "Going to a party, make it fun and bold",
  Beach:        "Going to the beach, light and breezy",
  "Dinner date":    "Smart-casual dinner date, polished but relaxed",
  "Office casual":  "Office casual, comfortable but put together",
  "Weekend layers": "Relaxed weekend outfit with easy layers",
};


/* ── Outfit field row ─────────────────────────────────────────── */
function OutfitRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-sm">
      <span className="w-24 shrink-0 text-white/30 font-medium">{label}</span>
      <span className="text-white/75 leading-snug">{value}</span>
    </div>
  );
}

/* ── Main component ───────────────────────────────────────────── */

type Gender = "Women" | "Men";

type TryOnCard = {
  category: string;
  resultImageUrl: string;
};

type ProductInfo = {
  category: string;
  name: string;
  imageUrl: string | null;
  productLink: string | null;
  brand: string | null;
  brandLogoUrl: string | null;
};

function extractProductFields(obj: Record<string, unknown>, category: string) {
  const str = (k: string) => (typeof obj[k] === "string" ? (obj[k] as string) : null);
  const productLink =
    str("productLink") ?? str("link") ?? str("url") ?? str("sourceUrl") ?? str("productUrl") ?? str("shopUrl");
  const brand =
    str("brand") ??
    str("brandName") ??
    str("retailer") ??
    str("merchant") ??
    str("seller") ??
    str("store") ??
    inferBrandFromLink(productLink);
  const brandLogoUrl =
    str("brandLogoUrl") ?? str("brandLogo") ?? str("logoUrl") ?? str("retailerLogo") ?? str("merchantLogo");
  return {
    category,
    name: str("name") ?? str("title") ?? str("productName") ?? category,
    imageUrl: str("imageUrl") ?? str("image") ?? str("thumbnail") ?? str("productImageUrl"),
    productLink,
    brand,
    brandLogoUrl,
  } satisfies ProductInfo;
}

function ProductCard({ item, onClick, lightTheme = false }: { item: ProductInfo; onClick?: () => void; lightTheme?: boolean }) {
  const CardContent = (
    <>
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt={item.name}
          className={`w-12 h-12 rounded-xl object-cover shrink-0 ${lightTheme ? "border border-black/[0.06] shadow-xs" : "border border-white/[0.06]"}`}
        />
      ) : (
        <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center ${lightTheme ? "bg-black/[0.04] text-black/40" : "bg-[rgba(192,192,192,0.08)] text-white/20"}`}>
          <span className="text-[10px] font-bold uppercase">{item.category.slice(0, 1)}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={`text-[12.5px] font-semibold leading-tight line-clamp-2 ${lightTheme ? "text-[#1a1a1e]" : "text-white/80"}`}>{item.name}</p>
        <p className={`text-[10px] mt-0.5 uppercase tracking-wide truncate ${lightTheme ? "text-black/40" : "text-white/30"}`}>{item.category}</p>
      </div>
      <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${lightTheme ? "text-black/40" : "text-white/25"}`} />
    </>
  );

  if (item.productLink) {
    return (
      <motion.a
        href={item.productLink}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (onClick) {
            e.preventDefault();
            onClick();
          }
        }}
        whileTap={{ scale: 0.97 }}
        className={`flex items-center gap-3 w-full p-3 rounded-2xl transition-all text-left cursor-pointer ${
          lightTheme
            ? "border border-black/[0.08] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:border-black/20 hover:-translate-y-0.5"
            : "border border-[rgba(192,192,192,0.12)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(192,192,192,0.28)] hover:bg-[rgba(255,255,255,0.06)]"
        }`}
      >
        {CardContent}
      </motion.a>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      whileTap={{ scale: 0.97 }}
      className={`flex items-center gap-3 w-full p-3 rounded-2xl text-left ${
        lightTheme
          ? "border border-black/[0.08] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.04)]"
          : "border border-[rgba(192,192,192,0.12)] bg-[rgba(255,255,255,0.03)]"
      }`}
    >
      {CardContent}
    </motion.div>
  );
}

const OVERLAY_CONTAINER_VARIANTS = {
  hidden: {},
  show: { transition: { staggerChildren: 0.32, delayChildren: 0.2 } },
};
const OVERLAY_CARD_VARIANTS = (i: number) => ({
  hidden: { x: i % 2 === 0 ? -70 : 70, opacity: 0 },
  show: { x: 0, opacity: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
});

type StylistToolProps = {
  /** Text to inject from a parent (e.g. card click). */
  externalPrompt?: string;
  /** Increment each time you want to inject a new prompt. */
  externalPromptKey?: number;
  /** Applied with externalPrompt: which model set to show on the hero stage. */
  externalGender?: Gender;
  /** Applied with externalPrompt: the visitor's photo (data URL), put in front on the hero stage. */
  externalPhoto?: string;
  /** Applied with externalGender: which of that gender's models goes in front (defaults to the first). */
  externalModelId?: string;
  /** Start styling as soon as the external prompt is applied, without a tap on the prompt's button. */
  autoStart?: boolean;
  /**
   * Keep the finished result in storage so a reload brings it back (default). Embedded uses,
   * like the Explore sheet, turn this off so one look's result never shows up for another.
   */
  persistResult?: boolean;
  /** Override the submit button label. Defaults to "Generate Outfit Ideas". */
  submitLabel?: string;
  /** Override the chip set. Defaults to DEFAULT_CHIPS. */
  chips?: string[];
  /** Override typewriter placeholder prompts. Defaults to DEFAULT_PROMPTS. */
  prompts?: string[];
  /** Light editorial color scheme (white bg, dark text). */
  lightTheme?: boolean;
  /** Show model picker immediately; user picks prompt + model together before generating. */
  alwaysShowPicker?: boolean;
  /** Notifies parent of WTW light-flow screen changes (input / loading / result). */
  onFlowScreenChange?: (screen: WtwFlowScreen) => void;
  /** The result has arrived while the loading screen is still up, waiting on "See my look". */
  onLookReady?: () => void;
  /** Render the V-shape hero stage (models, glass toggle, prompt pill) instead of the compact picker. */
  heroStage?: boolean;
};

/* ── Page Reload Persistence ────────────────────────────────────── */

const SAVED_TRYON_STORAGE_KEY = "slidez_active_tryon_result";

interface SavedTryOnPayload {
  query: string;
  gender: Gender;
  tryOnFinalImageUrl: string | null;
  tryOnItems: TryOnCard[];
  productItems: ProductInfo[];
  pickerSelectedId: string | null;
  pickerSelectedSrc: string | null;
  selectedModelSrc: string | null;
  stylistCompliment: string;
  stylistMega: string;
  stylistClosing: string;
  timestamp: number;
}

function saveTryOnToStorage(data: SavedTryOnPayload) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(data);
    sessionStorage.setItem(SAVED_TRYON_STORAGE_KEY, serialized);
    localStorage.setItem(SAVED_TRYON_STORAGE_KEY, serialized);
  } catch (e) {
    console.warn("Could not save try-on result to storage:", e);
  }
}

function clearTryOnFromStorage() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(SAVED_TRYON_STORAGE_KEY);
    localStorage.removeItem(SAVED_TRYON_STORAGE_KEY);
  } catch {}
}

function loadTryOnFromStorage(): SavedTryOnPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      sessionStorage.getItem(SAVED_TRYON_STORAGE_KEY) ||
      localStorage.getItem(SAVED_TRYON_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedTryOnPayload;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      Date.now() - (parsed.timestamp || 0) > 24 * 60 * 60 * 1000
    ) {
      clearTryOnFromStorage();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function StylistTool({
  externalPrompt,
  externalPromptKey,
  externalGender,
  externalPhoto,
  externalModelId,
  autoStart = false,
  persistResult = true,
  submitLabel = "Generate Outfit Ideas",
  chips = DEFAULT_CHIPS,
  prompts = DEFAULT_PROMPTS,
  lightTheme = false,
  alwaysShowPicker = false,
  onFlowScreenChange,
  onLookReady,
  heroStage = false,
}: StylistToolProps = {}) {
  const [gender, setGender] = useState<Gender>("Women");
  const [input, setInput] = useState("");
  const [results, setResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [chipResults, setChipResults] = useState<ChipOutfit[] | null>(null);
  const [activeChip, setActiveChip] = useState<string | null>(null);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [pickerStep,      setPickerStep]      = useState<"gender" | "models">("gender");
  const [pickerGender,    setPickerGender]    = useState<Gender | null>(null);
  const [showOutfitDialog, setShowOutfitDialog] = useState(false);
  const [outfitImagePreview, setOutfitImagePreview] = useState<string | null>(null);
  const [outfitImageBase64, setOutfitImageBase64] = useState<string | null>(null);
  const [outfitImageMimeType, setOutfitImageMimeType] = useState<string>("image/jpeg");
  const [showIconTooltip, setShowIconTooltip] = useState(false);
  const [tryOnItems, setTryOnItems] = useState<TryOnCard[]>([]);
  const [tryOnFinalImageUrl, setTryOnFinalImageUrl] = useState<string | null>(null);
  const [tryOnStage, setTryOnStage] = useState<string | null>(null);
  const [tryOnError, setTryOnError] = useState<string | null>(null);
  // Auth gate: when an anonymous user completes a try-on, results are stashed here
  // and revealed only after Google sign-in (which links, preserving the UID).
  const [pendingResults, setPendingResults] = useState<{
    finalImageUrl: string | null;
    items: TryOnCard[];
  } | null>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [gateBusy, setGateBusy] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const { user: authUser } = useAuth();
  const [selectedModelSrc, setSelectedModelSrc] = useState<string | null>(null);
  const [productItems, setProductItems] = useState<ProductInfo[]>([]);
  const [stylistCompliment, setStylistCompliment] = useState(FALLBACK_COMPLIMENT);
  const [stylistMega, setStylistMega] = useState(FALLBACK_MEGA);
  const [stylistClosing, setStylistClosing] = useState(FALLBACK_CLOSING);
  const [wtwCinematicActive, setWtwCinematicActive] = useState(false);
  const outfitFileRef = useRef<HTMLInputElement>(null);
  const photoFileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const tryOnRunSeqRef = useRef(0);
  const [autoGo, setAutoGo] = useState(0);
  const autoStartedRef = useRef(0);
  const [pickerSelectedId, setPickerSelectedId] = useState<string | null>(
    heroStage ? STAGE_MODELS.Women[0].id : alwaysShowPicker ? "model-brown-w" : null
  );
  const [pickerSelectedSrc, setPickerSelectedSrc] = useState<string | null>(
    heroStage ? STAGE_MODELS.Women[0].src : alwaysShowPicker ? DEFAULT_WTW_WOMAN_SRC : null
  );
  // Hero stage: the visitor's own photo stays in the lineup (in front) once uploaded.
  const [stageUpload, setStageUpload] = useState<string | null>(null);

  // Auto-show tooltip on mount, dismiss after 4s
  useEffect(() => {
    const show = setTimeout(() => setShowIconTooltip(true), 1200);
    const hide = setTimeout(() => setShowIconTooltip(false), 5000);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);

  // Restore active try-on result across page reloads
  useEffect(() => {
    if (!persistResult) return;
    const saved = loadTryOnFromStorage();
    if (
      !saved ||
      (!saved.tryOnFinalImageUrl &&
        (!saved.tryOnItems || saved.tryOnItems.length === 0))
    ) {
      return;
    }

    if (saved.query) {
      setQuery(saved.query);
      setInput(saved.query);
    }
    if (saved.gender) setGender(saved.gender);
    if (saved.tryOnFinalImageUrl) setTryOnFinalImageUrl(saved.tryOnFinalImageUrl);
    if (Array.isArray(saved.tryOnItems)) setTryOnItems(saved.tryOnItems);
    if (Array.isArray(saved.productItems)) setProductItems(saved.productItems);
    if (saved.pickerSelectedId) setPickerSelectedId(saved.pickerSelectedId);
    if (saved.pickerSelectedSrc) setPickerSelectedSrc(saved.pickerSelectedSrc);
    if (saved.selectedModelSrc) setSelectedModelSrc(saved.selectedModelSrc);
    if (saved.stylistCompliment) setStylistCompliment(saved.stylistCompliment);
    if (saved.stylistMega) setStylistMega(saved.stylistMega);
    if (saved.stylistClosing) setStylistClosing(saved.stylistClosing);

    setResults(true);
    setLoading(false);
    setWtwCinematicActive(false);

    setShowAuthGate(false);
    setPendingResults(null);
  }, []);
  const placeholder = useTypewriter(!input && !results && tryOnItems.length === 0 && !showModelPicker, prompts);

  /* ── Auth gate + analytics helpers ─────────────────────────────── */

  type WebTryOnDetails = {
    itemCount: number;
    /** Occasion text the user typed. */
    prompt: string;
    /**
     * Uploaded photo or selected model src. Only http(s) URLs are stored —
     * uploads are data URLs (megabytes) and are skipped; the source type is
     * recorded instead so we still know which avatar was used.
     */
    userImageSrc?: string | null;
    resultImageUrl?: string | null;
    products?: ProductInfo[];
  };

  /** Firestore-safe URL: http(s) only, otherwise null. */
  const asHttpUrl = (u?: string | null): string | null =>
    u && /^https?:\/\//i.test(u) ? u : null;

  /**
   * Tracks one web try-on run across the analytics collections, mirroring how the
   * other platforms (ext / Shopify / app) record themselves — so web shows up in the
   * dashboard with platform 'web'. Also stores the enriched run payload
   * (prompt, avatar, result image, products).
   *
   * All writes are fire-and-forget and additive-only:
   * - try_on_events / analytics_tryons use addDoc (new docs, never overwrites).
   * - analytics_users uses setDoc with { merge: true } + increment/arrayUnion
   *   (only touches web's own fields; other platforms' data is untouched).
   * Each write is isolated in its own try/catch and never awaited, so a web
   * analytics failure can never block the try-on flow or affect other platforms.
   *
   * Field names mirror the exact shapes the dashboard queries:
   * - try_on_events: created_at is snake_case, like the other platforms' docs.
   * - analytics_tryons: ownerUid / startedAt (what the dashboard's profile lookup reads).
   * - analytics_users: userId / eventCount / lastSeenAt (the per-user rollup shape).
   */
  function trackWebTryOn(userId: string, details: WebTryOnDetails) {
    const device = webDevice();

    // 1) try_on_events — the source-of-truth collection behind the try-ons/day chart.
    //    Kept lean: high-volume chart queries only need platform/device/created_at.
    try {
      void addDoc(collection(firestoreDb, "try_on_events"), {
        userId,
        platform: "web",
        device,
        created_at: serverTimestamp(),
      });
    } catch (err) {
      console.warn("try_on_events write failed:", err);
    }

    // 2) analytics_tryons — enriched per-run record (prompt, avatar, result, products).
    try {
      void addDoc(collection(firestoreDb, "analytics_tryons"), {
        ownerUid: userId,
        platform: "web",
        device,
        itemCount: details.itemCount,
        status: "completed",
        prompt: details.prompt,
        userImageUrl: asHttpUrl(details.userImageSrc),
        userImageSource: details.userImageSrc
          ? details.userImageSrc.startsWith("data:")
            ? "upload"
            : "model"
          : null,
        resultImageUrl: asHttpUrl(details.resultImageUrl),
        products: (details.products ?? []).slice(0, 20).map((p) => ({
          name: p.name ?? null,
          brand: p.brand ?? null,
          category: p.category ?? null,
          productLink: asHttpUrl(p.productLink),
          imageUrl: asHttpUrl(p.imageUrl),
        })),
        startedAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn("analytics_tryons write failed:", err);
    }

    // 3) analytics_users — per-user rollup. Doc ID is the Firebase UID, which stays
    // stable across the auth gate (linkWithPopup preserves the UID).
    try {
      void setDoc(
        doc(firestoreDb, "analytics_users", userId),
        {
          userId,
          eventCount: increment(1),
          lastSeenAt: serverTimestamp(),
          platforms: arrayUnion("web"),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn("analytics_users write failed:", err);
    }
  }

  /**
   * Reveals try-on results. For anonymous users, the result image alone is gated
   * behind a glossy blur overlay while the rest of the results screen remains visible.
   */
  function revealTryOnResults(
    finalImageUrl: string | null,
    cards: TryOnCard[],
    productsToSave?: ProductInfo[]
  ) {
    const currentUser = auth.currentUser;
    setTryOnFinalImageUrl(finalImageUrl);
    setTryOnItems(cards);
    setTryOnStage(null);
    // the loading screen stays up until "See my look" is pressed
    setResults(true);

    setShowAuthGate(false);
    setPendingResults(null);

    const itemsToPersist = productsToSave ?? productItems;
    if (persistResult) saveTryOnToStorage({
      query: (query || input).trim(),
      gender,
      tryOnFinalImageUrl: finalImageUrl,
      tryOnItems: cards,
      productItems: itemsToPersist,
      pickerSelectedId,
      pickerSelectedSrc,
      selectedModelSrc,
      stylistCompliment,
      stylistMega,
      stylistClosing,
      timestamp: Date.now(),
    });
  }

  async function handleGateSignIn() {
    setGateBusy(true);
    setGateError(null);
    trackWebEvent("gate_sign_in_clicked");
    try {
      await linkAnonymousWithGoogle();
      const currentUser = auth.currentUser;
      if (currentUser && !currentUser.isAnonymous) {
        trackWebEvent("gate_sign_in_success");
        setShowAuthGate(false);
        setPendingResults(null);
        const saved = loadTryOnFromStorage();
        if (saved) {
          saveTryOnToStorage({ ...saved, timestamp: Date.now() });
        }
      }
    } catch {
      trackWebEvent("gate_sign_in_failed");
      setGateError("Sign-in failed. Please try again.");
    } finally {
      setGateBusy(false);
    }
  }

  // If the user signs in via the navbar while the gate is open, reveal results.
  useEffect(() => {
    if (showAuthGate && authUser && !authUser.isAnonymous) {
      setShowAuthGate(false);
      setPendingResults(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAuthGate, authUser]);


  // Inject external prompt whenever the key increments
  useEffect(() => {
    if (!externalPrompt) return;
    setInput(externalPrompt);
    setResults(false);
    setChipResults(null);
    setActiveChip(null);
    if (externalGender) {
      const model = STAGE_MODELS[externalGender].find((m) => m.id === externalModelId) ?? STAGE_MODELS[externalGender][0];
      setGender(externalGender);
      setStageUpload(null);
      setPickerSelectedId(model?.id ?? null);
      setPickerSelectedSrc(model?.src ?? null);
      setSelectedModelSrc(model?.src ?? null);
    }
    if (externalPhoto) {
      setStageUpload(externalPhoto);
      setPickerSelectedId(STAGE_UPLOAD_ID);
      setPickerSelectedSrc(externalPhoto);
      setSelectedModelSrc(externalPhoto);
    }
    if (autoStart) setAutoGo(externalPromptKey ?? 1);
    else setTimeout(() => inputRef.current?.focus(), 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPromptKey]);

  // autoStart: runs once the external prompt, model and photo above have all landed in state
  useEffect(() => {
    if (!autoGo || autoStartedRef.current === autoGo) return;
    autoStartedRef.current = autoGo;
    handleLightCTA();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoGo]);


  const handleChip = (chip: string) => {
    const prompt = CHIP_PROMPTS[chip] ?? chip;
    setInput(prompt);
    setActiveChip(chip);
    if (alwaysShowPicker) return;
    setChipResults(null);
    setResults(false);
    setShowModelPicker(false);
    setQuery(prompt);
    setTryOnItems([]);
    setTryOnFinalImageUrl(null);
    setTryOnError(null);
    setTryOnStage(null);
    setProductItems([]);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowModelPicker(true);
    }, 250);
  };

  const handleSubmit = () => {
    if (!input.trim() || loading) return;
    if (alwaysShowPicker) return;
    setQuery(input.trim());
    setChipResults(null);
    setActiveChip(null);
    setResults(false);
    setShowModelPicker(false);
    setTryOnItems([]);
    setTryOnFinalImageUrl(null);
    setTryOnError(null);
    setTryOnStage(null);
    setProductItems([]);
    setLoading(true);
    setTimeout(() => { setLoading(false); setShowModelPicker(true); }, 250);
  };

  const handleLightCTA = () => {
    if (loading) return;
    const promptToUse = input.trim() || (activeChip ? (CHIP_PROMPTS[activeChip] ?? activeChip) : "");
    if (!promptToUse) {
      inputRef.current?.focus();
      return;
    }
    const modelSrcToUse = pickerSelectedSrc || WTW_PICKER_MODELS[gender][0]?.src || DEFAULT_WTW_WOMAN_SRC;
    setQuery(promptToUse);
    setInput(promptToUse);
    handleModelPick(gender, modelSrcToUse);
  };

  async function generateTryOn(args: {
    prompt: string;
    selectedGender: Gender;
    userProvidedItems?: Array<{ category: string; imageBase64: string; mimeType?: string }>;
    userImageBase64?: string;
    userMimeType?: string;
  }) {
    const runSeq = ++tryOnRunSeqRef.current;
    clearTryOnFromStorage();
    setResults(false);
    setTryOnItems([]);
    setTryOnFinalImageUrl(null);
    setTryOnError(null);
    setShowAuthGate(false);
    setPendingResults(null);
    setGateError(null);

    if (!args.prompt.trim()) {
      setTryOnError("Please enter an occasion prompt first.");
      setResults(true);
      return;
    }

    trackWebEvent("try_on_started", { prompt: args.prompt.trim() });

    setLoading(true);
    setWtwCinematicActive(true);
    setTryOnStage("Analyzing your style...");
    setStylistCompliment(FALLBACK_COMPLIMENT);
    setStylistMega(FALLBACK_MEGA);
    setStylistClosing(FALLBACK_CLOSING);

    const promptText = args.prompt.trim();
    void (async () => {
      const [complimentRes, closingRes] = await Promise.all([
        generateStylistComplimentCallable({ prompt: promptText }),
        generateStylistClosingCallable({ prompt: promptText }),
      ]);
      if (runSeq !== tryOnRunSeqRef.current) return;
      if (complimentRes) setStylistCompliment(complimentRes);
      if (closingRes.mega) setStylistMega(closingRes.mega);
      if (closingRes.closing) setStylistClosing(closingRes.closing);
    })();

    try {
      const userId = await ensureAnonymousUserId();

      // If user attached an outfit image, analyze it now as part of the flow
      let analyzedImages: Array<{ category: string; color?: string; style?: string }> | undefined;
      if (outfitImageBase64) {
        try {
          setTryOnStage("Analyzing your outfit image...");
          const result = await analyzeClothingImageCallable({ imageBase64: outfitImageBase64, mimeType: outfitImageMimeType, analyzeAll: true });
          if (Array.isArray(result) && result.length > 0) {
            analyzedImages = result as typeof analyzedImages;
          } else if (result && typeof result === "object" && "items" in result && Array.isArray((result as { items: unknown[] }).items)) {
            analyzedImages = (result as { items: typeof analyzedImages }).items;
          }
        } catch {
          // Analysis failed — continue without outfit context
        }
        if (runSeq !== tryOnRunSeqRef.current) return;
        setTryOnStage("Analyzing your style...");
      }

      const intent = await analyzeOutfitIntentCallable({
        prompt: args.prompt,
        gender: args.selectedGender,
        analyzedImages,
      });

      if (runSeq !== tryOnRunSeqRef.current) return;

      setTryOnStage("Finding matching outfits...");
      const products = (await fetchOutfitProductsCallable({
        intent,
        productsPerCategory: 3,
        userId,
      })) as { recommendations?: unknown[] };

      const recommendations = Array.isArray(products.recommendations) ? products.recommendations : [];

      console.log("🔍 DEBUG: recommendations length", recommendations.length);
      if (recommendations.length > 0) {
        const first = recommendations[0] as Record<string, unknown>;
        console.log("🔍 DEBUG: first rec category", first["category"]);
        console.log("🔍 DEBUG: first rec products", first["products"]);
      }

      const productInfos: ProductInfo[] = recommendations
        .flatMap((rec) => {
          const r = rec as Record<string, unknown>;
          const category = (typeof r["category"] === "string" ? r["category"] : null) ?? "Product";
          const nested = Array.isArray(r["products"]) ? r["products"] : [];
          if (nested.length === 0) {
            return [];
          }
          return nested.slice(0, 1).map((prod) => {
            const p = prod as Record<string, unknown>;
            console.log("🔍 DEBUG: Raw product from backend in StylistTool:", p);
            return extractProductFields(p, category);
          });
        })
        .filter(
          (item) =>
            Boolean(item.imageUrl) ||
            Boolean(item.productLink) ||
            (Boolean(item.name) && item.name.trim().toLowerCase() !== item.category.trim().toLowerCase())
        );
      console.log("🔍 DEBUG: productInfos extracted", productInfos);
      setProductItems(productInfos);

      if (runSeq !== tryOnRunSeqRef.current) return;

      // Resolve person image base64
      let personBase64 = args.userImageBase64;
      let personMime = args.userMimeType || "image/jpeg";

      if (!personBase64 && selectedModelSrc) {
        try {
          const { imageBase64, mimeType } = selectedModelSrc.startsWith("data:")
            ? (() => {
                const commaIdx = selectedModelSrc.indexOf(",");
                const mimeMatch = selectedModelSrc.slice(0, commaIdx).match(/^data:([^;]+)/);
                return {
                  imageBase64: commaIdx >= 0 ? selectedModelSrc.slice(commaIdx + 1) : selectedModelSrc,
                  mimeType: mimeMatch?.[1] || "image/jpeg",
                };
              })()
            : await fetchImageBase64(selectedModelSrc);
          personBase64 = imageBase64;
          personMime = mimeType;
        } catch (e) {
          console.warn("Could not load model image base64:", e);
        }
      }

      if (!personBase64) {
        try {
          const fallbackSrc =
            args.selectedGender === "Men" ? DEFAULT_WTW_MAN_SRC : DEFAULT_WTW_WOMAN_SRC;
          const { imageBase64, mimeType } = await fetchImageBase64(fallbackSrc);
          personBase64 = imageBase64;
          personMime = mimeType;
        } catch (e) {
          console.warn("Could not load default model image base64:", e);
        }
      }

      setTryOnStage("Generating your try-on images...");
      // TODO(rate-limit): enforce a server-side per-UID daily cap for anonymous users
      // in the executeMultiItemTryOn callable (each run burns Vertex AI spend; client-side
      // counters are bypassable). When the cap is hit, surface a friendly
      // "daily free limit reached — sign in for more" message here instead of calling.
      const tryOn = (await executeMultiItemTryOnCallable({
        recommendations,
        userId,
        userProvidedItems: args.userProvidedItems,
        userImageBase64: personBase64,
        userMimeType: personMime,
      })) as Record<string, unknown> | null;

      if (runSeq !== tryOnRunSeqRef.current) return;

      const rawFinalImageUrl =
        tryOn?.finalImageUrl ??
        tryOn?.imageUrl ??
        tryOn?.gridImageUrl ??
        tryOn?.resultImageUrl;
      const finalImageUrl = typeof rawFinalImageUrl === "string" ? rawFinalImageUrl : null;

      const itemResults: unknown[] = Array.isArray(tryOn?.itemResults) ? tryOn.itemResults : [];

      if (!finalImageUrl && typeof tryOn?.errorMessage === "string" && tryOn.errorMessage.trim()) {
        throw new Error(tryOn.errorMessage.trim());
      }

      const cards: TryOnCard[] = itemResults
        .map((it) => {
          const itObj = it as Record<string, unknown>;
          const resultImageUrl =
            typeof itObj?.resultImageUrl === "string" ? itObj.resultImageUrl : null;
          if (!resultImageUrl) return null;
          return {
            category: typeof itObj?.category === "string" ? itObj.category : "Outfit",
            resultImageUrl,
          } satisfies TryOnCard;
        })
        .filter(Boolean) as TryOnCard[];

      setTryOnFinalImageUrl(finalImageUrl);
      setTryOnItems(cards);
      // Log the run (the run happened regardless of gating).
      trackWebTryOn(userId, {
        itemCount: cards.length,
        prompt: (query || input).trim(),
        userImageSrc: pickerSelectedSrc ?? selectedModelSrc,
        resultImageUrl: finalImageUrl,
        products: productInfos,
      });
      // Gate anonymous users behind Google sign-in before revealing.
      revealTryOnResults(finalImageUrl, cards, productInfos);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to generate your try-on. Please try again.";
      setTryOnError(message);
      setTryOnStage(null);
      setTryOnItems([]);
      setResults(true); // Show fallback UI if the pipeline fails.
      setWtwCinematicActive(false);
    } finally {
      if (runSeq === tryOnRunSeqRef.current) setLoading(false);
    }
  }

  const handleModelPick = async (g: Gender, modelSrc: string) => {
    setGender(g);
    setShowModelPicker(false);
    setPickerStep("gender");
    setPickerGender(null);
    const prompt = (query || input).trim();
    setLoading(true);
    setWtwCinematicActive(true);
    setTryOnStage("Setting up model...");
    let personImageBase64: string | undefined;
    let personMimeType: string | undefined;
    try {
      setSelectedModelSrc(modelSrc);
      trackWebEvent("model_selected");
      const { imageBase64, mimeType } = modelSrc.startsWith("data:")
        ? (() => {
            const commaIdx = modelSrc.indexOf(",");
            const mimeMatch = modelSrc.slice(0, commaIdx).match(/^data:([^;]+)/);
            return {
              imageBase64: commaIdx >= 0 ? modelSrc.slice(commaIdx + 1) : modelSrc,
              mimeType: mimeMatch?.[1] || "image/jpeg",
            };
          })()
        : await fetchImageBase64(modelSrc);
      personImageBase64 = imageBase64;
      personMimeType = mimeType;
      const userId = await ensureAnonymousUserId();
      await setupPersonPhoto(userId, imageBase64, mimeType);
    } catch {
      // If setup fails, continue anyway — backend now receives userImageBase64 directly
    }
    await generateTryOn({
      prompt,
      selectedGender: g,
      userImageBase64: personImageBase64,
      userMimeType: personMimeType,
    });
  };

  const handlePhotoUpload = () => {
    photoFileRef.current?.click();
  };

  const handleClearUploadedPhoto = () => {
    setStageUpload(null);
    setPickerSelectedId(null);
    setPickerSelectedSrc(null);
    setSelectedModelSrc(null);
    if (photoFileRef.current) photoFileRef.current.value = "";
  };

  const handlePhotoFileChange = async () => {
    const file_ = photoFileRef.current?.files?.[0] ?? null;
    if (!file_) return;

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read image."));
        reader.readAsDataURL(file_);
      });
      const commaIdx = dataUrl.indexOf(",");
      const imageBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
      const mimeType = file_.type || "image/jpeg";

      if (alwaysShowPicker) {
        setStageUpload(dataUrl);
        setPickerSelectedId("upload");
        setPickerSelectedSrc(dataUrl);
        setSelectedModelSrc(dataUrl);
        setTryOnError(null);
        trackWebEvent("photo_uploaded");

        void detectPersonGenderCallable({ imageBase64, mimeType })
          .then((detected) => {
            const mappedGender: Gender | null =
              detected === "male" ? "Men" : detected === "female" ? "Women" : null;
            if (mappedGender) setGender(mappedGender);
          })
          .catch(() => {
            // Gender stays on current toggle; user can switch manually.
          });

        return;
      }

      setShowModelPicker(false);
      setTryOnItems([]);
      setTryOnFinalImageUrl(null);
      setTryOnStage(null);
      setTryOnError(null);
      trackWebEvent("photo_uploaded");

      const prompt = (query || input).trim();
      setLoading(true);
      setTryOnStage("Detecting gender from photo...");
      setSelectedModelSrc(dataUrl);

      const detected = await detectPersonGenderCallable({ imageBase64, mimeType });
      const mappedGender: Gender | null = detected === "male" ? "Men" : detected === "female" ? "Women" : null;
      if (!mappedGender) throw new Error("Could not detect gender from your photo. Please try a clearer photo.");

      setGender(mappedGender);
      setTryOnStage("Uploading your photo...");

      const userId = await ensureAnonymousUserId();
      await setupPersonPhoto(userId, imageBase64, mimeType);

      await generateTryOn({
        prompt,
        selectedGender: mappedGender,
        userImageBase64: imageBase64,
        userMimeType: mimeType,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to process your photo. Please try again.";
      setTryOnError(message);
      setTryOnStage(null);
      setResults(true);
      setWtwCinematicActive(false);
    } finally {
      if (photoFileRef.current) photoFileRef.current.value = "";
      if (!alwaysShowPicker) setLoading(false);
    }
  };

  const handleOutfitFileChange = async () => {
    const file = outfitFileRef.current?.files?.[0] ?? null;
    if (!file) return;
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read image."));
      reader.readAsDataURL(file);
    });
    const commaIdx = dataUrl.indexOf(",");
    const imageBase64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
    const mimeType = file.type || "image/jpeg";
    setOutfitImageBase64(imageBase64);
    setOutfitImageMimeType(mimeType);
    setOutfitImagePreview(URL.createObjectURL(file));
    setShowOutfitDialog(false);
  };

  const handleWtwSequenceComplete = useCallback(() => {
    setWtwCinematicActive(false);
  }, []);

  /** Runs the same prompt on the same person again. */
  const handleRetry = () => {
    const modelSrc = pickerSelectedSrc ?? selectedModelSrc ?? WTW_PICKER_MODELS[gender][0]?.src;
    if (!modelSrc || !(query || input).trim()) return;
    trackWebEvent("try_on_retried");
    setProductItems([]);
    setTryOnError(null);
    void handleModelPick(gender, modelSrc);
  };

  const handleReset = () => {
    clearTryOnFromStorage();
    trackWebEvent("try_on_restarted");
    setInput("");
    setResults(false);
    setLoading(false);
    setWtwCinematicActive(false);
    setQuery("");
    setChipResults(null);
    setActiveChip(null);
    setShowModelPicker(false);
    setTryOnItems([]);
    setTryOnFinalImageUrl(null);
    setTryOnStage(null);
    setTryOnError(null);
    setSelectedModelSrc(null);
    setOutfitImageBase64(null);
    setOutfitImageMimeType("image/jpeg");
    setOutfitImagePreview(null);
    setProductItems([]);
    const resetModel = heroStage ? STAGE_MODELS[gender][0] : null;
    setPickerSelectedId(resetModel?.id ?? null);
    setPickerSelectedSrc(resetModel?.src ?? null);
    setStageUpload(null);
    setShowAuthGate(false);
    setPendingResults(null);
    setGateError(null);
    inputRef.current?.focus();
  };

  const hasAnyResults = results || tryOnItems.length > 0 || chipResults !== null || (!alwaysShowPicker && showModelPicker);
  const lightReady = alwaysShowPicker && !!input.trim() && !!pickerSelectedSrc;

  const wtwLightFlow = lightTheme && alwaysShowPicker;
  const wtwShowLoading = wtwLightFlow && wtwCinematicActive;
  const wtwShowResult = wtwLightFlow && results && !wtwCinematicActive;
  const wtwShowInput = !wtwShowLoading && !wtwShowResult;

  const wtwModelName =
    pickerSelectedId === "upload" || (selectedModelSrc?.startsWith("data:") ?? false)
      ? "Your photo"
      : WTW_PICKER_MODELS[gender].find(
          (m) => m.id === pickerSelectedId || m.src === pickerSelectedSrc
        )?.name ?? "Model";

  useEffect(() => {
    if (!wtwLightFlow || !onFlowScreenChange) return;
    if (wtwShowResult) onFlowScreenChange("result");
    else if (wtwShowLoading) onFlowScreenChange("loading");
    else onFlowScreenChange("input");
  }, [wtwLightFlow, wtwShowResult, wtwShowLoading, onFlowScreenChange]);

  const lookReady = wtwShowLoading && results && !loading;
  useEffect(() => {
    if (lookReady) onLookReady?.();
  }, [lookReady, onLookReady]);

  /* ── Hero stage (V-shape models + prompt pill) ─────────────── */
  const stageModels: StageModel[] = [
    ...STAGE_MODELS[gender],
    {
      id: STAGE_UPLOAD_ID,
      src: stageUpload,
      alt: stageUpload ? "Your photo" : "Upload your photo",
      name: stageUpload ? "Your photo" : "Upload your photo",
    },
  ];
  const stageActive = Math.max(0, stageModels.findIndex((m) => m.id === pickerSelectedId));

  const selectStageModel = (m: StageModel | undefined) => {
    if (!m) return;
    setPickerSelectedId(m.id);
    setPickerSelectedSrc(m.src);
    setSelectedModelSrc(m.src);
  };

  const handleStageGender = (g: Gender) => {
    setGender(g);
    setStageUpload(null);
    selectStageModel(STAGE_MODELS[g][0]);
  };

  const renderHeroStage = () => (
    <>
      <input ref={photoFileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoFileChange} />
      <HeroStage
        gender={gender}
        onGender={handleStageGender}
        models={stageModels}
        activeIndex={stageActive}
        onSelect={(i) => selectStageModel(stageModels[i])}
        onUploadClick={handlePhotoUpload}
        onClearUploadedPhoto={handleClearUploadedPhoto}
        input={input}
        onInput={(v) => {
          setInput(v);
          if (results) setResults(false);
        }}
        inputRef={inputRef}
        placeholder={placeholder || "What should I wear to dinner?"}
        submitLabel={submitLabel}
        loading={loading}
        onSubmit={handleLightCTA}
        chips={chips}
        activeChip={activeChip}
        onChip={handleChip}
        announce={stageModels[stageActive]?.alt}
      />
    </>
  );

  const renderInputSection = () => (
    <>
      {/* ── Input box ────────────────────────────────────────────── */}
      <div className="relative" style={{ isolation: "isolate" }}>
        {lightTheme ? (
          /* ── Light-theme input (capsule with ↗ button) ── */
          <div className="flex items-center gap-2 sm:gap-3 rounded-full bg-white border border-neutral-200/90 pl-5 sm:pl-7 pr-1.5 sm:pr-2 py-1.5 sm:py-2 shadow-[0_2px_16px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02)] transition-shadow duration-200 focus-within:shadow-[0_4px_24px_rgba(0,0,0,0.08),0_1px_4px_rgba(0,0,0,0.04)] focus-within:border-neutral-300">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => { setInput(e.target.value); if (results) setResults(false); }}
              onKeyDown={(e) => e.key === "Enter" && (alwaysShowPicker ? handleLightCTA() : handleSubmit())}
              placeholder={placeholder || "Dinner in SoHo, smart casual..."}
              className="flex-1 bg-transparent text-[#0d0d0d] text-base sm:text-[17px] outline-none placeholder:text-neutral-400 min-w-0 py-1.5 sm:py-2 font-normal"
              suppressHydrationWarning
            />
            <AnimatePresence>
              {input && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={() => { setInput(""); setActiveChip(null); }}
                  className="text-neutral-300 hover:text-neutral-600 transition-colors shrink-0 p-1 cursor-pointer"
                  aria-label="Clear input"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              )}
            </AnimatePresence>
            <button
              onClick={alwaysShowPicker ? handleLightCTA : handleSubmit}
              disabled={loading}
              aria-label={submitLabel}
              className="shrink-0 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0d0d0d] flex items-center justify-center text-white hover:bg-neutral-800 active:scale-95 disabled:opacity-40 transition-all cursor-pointer shadow-sm"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 rounded-full border-2 border-white border-t-transparent"
                />
              ) : (
                <ArrowUpRight className="w-5 h-5 sm:w-5 sm:h-5 text-white stroke-[2.4]" />
              )}
            </button>
          </div>
        ) : (
          /* ── Dark-theme input ── */
          <div
            className={`flex items-center gap-3 px-5 py-3.5 rounded-full border transition-all duration-300 ${
              hasAnyResults
                ? "border-[rgba(192,192,192,0.3)] bg-[rgba(255,255,255,0.05)]"
                : "border-[rgba(192,192,192,0.18)] bg-[rgba(255,255,255,0.03)] focus-within:border-[rgba(192,192,192,0.42)] focus-within:bg-[rgba(255,255,255,0.05)]"
            }`}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (results) setResults(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder={placeholder}
              className="flex-1 bg-transparent text-white text-base outline-none placeholder:text-white/25 min-w-0"
              suppressHydrationWarning
            />
            <AnimatePresence>
              {(input || hasAnyResults) && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={handleReset}
                  className="text-white/25 hover:text-white/50 transition-colors shrink-0 cursor-pointer"
                  aria-label="Clear input"
                >
                  <X className="w-3.5 h-3.5" />
                </motion.button>
              )}
            </AnimatePresence>
            <button
              onClick={handleSubmit}
              disabled={!input.trim() || loading}
              aria-label={submitLabel}
              className="shrink-0 w-8 h-8 rounded-full gradient-silver flex items-center justify-center disabled:opacity-25 hover:opacity-85 transition-opacity cursor-pointer"
            >
              {loading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent"
                />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-black" />
              )}
            </button>
          </div>
        )}

        {/* Blinking cursor on typewriter (dark theme only) */}
        {!lightTheme && !input && !results && !chipResults && (
          <span
            className="absolute left-[3.25rem] top-1/2 -translate-y-1/2 w-px h-4 pointer-events-none"
            style={{ marginLeft: `${placeholder.length * 7.2}px` }}
          >
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.6, repeat: Infinity, repeatType: "reverse" }}
              className="block w-full h-full bg-white/30"
            />
          </span>
        )}

        {/* ── Outfit upload popover (above input box) ──────────────── */}
        <AnimatePresence>
          {showOutfitDialog && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-[40]"
                onClick={() => setShowOutfitDialog(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-[calc(100%+12px)] left-0 z-[50] w-1/5 min-w-[200px]"
              >
                <div className="relative rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)] bg-[rgba(14,14,14,0.97)] backdrop-blur-2xl shadow-[0_32px_64px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.04),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[rgba(192,192,192,0.2)] to-transparent" />
                  <div className="flex items-center justify-between px-3.5 pt-3.5 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-md bg-[rgba(192,192,192,0.08)] flex items-center justify-center">
                        <Image src="/tshirt.svg" alt="outfit" width={11} height={11} className="opacity-70" />
                      </div>
                      <p className="text-[11px] font-semibold text-white/75 tracking-tight">Style with outfit</p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowOutfitDialog(false)}
                      className="w-5 h-5 rounded-md flex items-center justify-center text-white/20 hover:text-white/50 hover:bg-white/[0.06] transition-all cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </motion.button>
                  </div>
                  <div className="h-px bg-[rgba(255,255,255,0.05)] mx-3.5" />

                  {/* Attached preview */}
                  {outfitImagePreview && (
                    <div className="mx-3.5 mt-3 mb-1 flex items-center gap-2 p-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04]">
                      <img
                        src={outfitImagePreview}
                        alt="Outfit reference"
                        className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-semibold text-emerald-400 leading-tight">Outfit attached</p>
                        <p className="text-[9px] text-white/30 mt-0.5">AI will style around this</p>
                      </div>
                      <button
                        onClick={() => { setOutfitImageBase64(null); setOutfitImagePreview(null); }}
                        className="shrink-0 text-white/20 hover:text-white/50 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <div className="p-3.5">
                    <input ref={outfitFileRef} type="file" accept="image/*" className="hidden" onChange={handleOutfitFileChange} />
                    <motion.button
                      whileHover={{ scale: 1.01, borderColor: "rgba(192,192,192,0.3)" }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => outfitFileRef.current?.click()}
                      className="flex flex-col items-center gap-1.5 w-full rounded-xl border border-dashed border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.04)] px-3 py-3 transition-colors duration-200 cursor-pointer"
                    >
                      <div className="w-6 h-6 rounded-lg bg-[rgba(192,192,192,0.07)] flex items-center justify-center">
                        <svg className="w-3 h-3 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                      </div>
                      <span className="text-[10px] text-white/35 font-medium leading-tight text-center">
                        {outfitImagePreview ? "Replace image" : "Upload from computer"}
                      </span>
                    </motion.button>
                  </div>

                  <div className="absolute -bottom-[5px] left-5 w-2.5 h-2.5 rotate-45 border-r border-b border-[rgba(255,255,255,0.08)] bg-[#0e0e0e]" />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* ── Suggestion chips ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-3.5 sm:mt-4">
        {chips.map((chip) => {
          const isSelected = activeChip === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => handleChip(chip)}
              className={
                lightTheme
                  ? `px-4 py-1.5 rounded-full text-sm transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-[#f0f0f2] text-neutral-900 font-medium shadow-none"
                        : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100/70 font-normal"
                    }`
                  : `px-4 py-2 rounded-full border text-sm transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? "border-[rgba(192,192,192,0.5)] bg-[rgba(192,192,192,0.12)] text-white"
                        : "border-[rgba(192,192,192,0.15)] text-white/40 hover:border-[rgba(192,192,192,0.3)] hover:text-white/70"
                    }`
              }
            >
              {!lightTheme && CHIP_EMOJI[chip] && (
                <span className="text-base leading-none">{CHIP_EMOJI[chip]}</span>
              )}
              {chip}
            </button>
          );
        })}
      </div>

      {/* ── Light model picker (swipable carousel) ── */}
      {alwaysShowPicker && !loading && !results && tryOnItems.length === 0 && (
        <div className="mt-5 sm:mt-6 w-full max-w-[620px] mx-auto text-left">
          <input ref={photoFileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoFileChange} />

          {/* Header Row: Title on left, Gender Toggle Pill on right */}
          <div className="flex items-end justify-between mb-3 sm:mb-4 px-1">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight leading-tight">
                Choose a model
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 font-normal mt-0.5">
                Or upload your own photo
              </p>
            </div>

            <div className="flex items-center p-0.5 sm:p-1 rounded-full border border-neutral-200/90 bg-white">
              {(["Women", "Men"] as const).map((g) => {
                const isActive = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGender(g);
                      const defaultModel = WTW_PICKER_MODELS[g][0];
                      setPickerSelectedId(defaultModel?.id ?? null);
                      setPickerSelectedSrc(defaultModel?.src ?? null);
                    }}
                    className={`px-4 sm:px-5 py-1 sm:py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-[#0d0d0d] text-white shadow-xs"
                        : "text-neutral-500 hover:text-neutral-900 bg-transparent"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Swipable model carousel (clean images without extra wrapping) */}
          <ModelSwiper
            gender={gender}
            selectedId={pickerSelectedId}
            selectedSrc={pickerSelectedSrc}
            onSelectModel={(id, src) => {
              setPickerSelectedId(id);
              setPickerSelectedSrc(src);
            }}
            onUploadClick={handlePhotoUpload}
            uploadedPhotoSrc={pickerSelectedId === "upload" ? pickerSelectedSrc : null}
            onClearUploadedPhoto={() => {
              handleClearUploadedPhoto();
              const defaultModel = WTW_PICKER_MODELS[gender][0];
              setPickerSelectedId(defaultModel?.id ?? null);
              setPickerSelectedSrc(defaultModel?.src ?? null);
            }}
          />
        </div>
      )}
    </>
  );

  return (
    <div className={`w-full mx-auto ${wtwLightFlow ? "" : wtwShowLoading || wtwShowResult ? "max-w-4xl" : "max-w-2xl"}`}>

      {wtwLightFlow ? (
        <div
          className={`relative w-full ${
            wtwShowLoading
              ? "flex items-center justify-center w-full min-h-[min(560px,calc(100vh-220px))]"
              : ""
          }`}
        >
          <AnimatePresence mode="wait">
            {wtwShowInput && (
              <motion.div
                key="wtw-input"
                initial={WTW_SCREEN_VARIANTS.initial}
                animate={WTW_SCREEN_VARIANTS.animate}
                exit={WTW_SCREEN_VARIANTS.exit}
                transition={WTW_SCREEN_TRANSITION}
                className="w-full"
              >
                {heroStage ? renderHeroStage() : renderInputSection()}
              </motion.div>
            )}

            {wtwShowLoading && (
              <motion.div
                key="wtw-loading"
                initial={WTW_SCREEN_VARIANTS.initial}
                animate={WTW_SCREEN_VARIANTS.animate}
                exit={WTW_SCREEN_VARIANTS.exit}
                transition={WTW_SCREEN_TRANSITION}
                className="w-full h-full flex items-center justify-center"
              >
                <WtwLoading
                  query={query || input}
                  apiDone={results && !loading}
                  productItems={productItems}
                  onSeeLook={handleWtwSequenceComplete}
                />
              </motion.div>
            )}

            {wtwShowResult && (
              <motion.div
                key="wtw-result"
                initial={WTW_SCREEN_VARIANTS.initial}
                animate={WTW_SCREEN_VARIANTS.animate}
                exit={WTW_SCREEN_VARIANTS.exit}
                transition={WTW_SCREEN_TRANSITION}
                className="w-full"
              >
                <WtwResult
                  query={query}
                  gender={gender}
                  modelName={wtwModelName}
                  tryOnFinalImageUrl={tryOnFinalImageUrl}
                  productItems={productItems}
                  tryOnError={tryOnError}
                  onRestart={handleReset}
                  onRetry={handleRetry}
                  isGated={showAuthGate}
                  onSignIn={handleGateSignIn}
                  gateBusy={gateBusy}
                  gateError={gateError}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        renderInputSection()
      )}

      {/* ── Model picker (shown after submit, before results) ────── */}
      {!alwaysShowPicker && (
      <AnimatePresence>
        {showModelPicker && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-sm mx-auto"
          >
            <input ref={photoFileRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoFileChange} />

            <AnimatePresence mode="wait">
              {pickerStep === "gender" ? (

                /* ── Step 1: Gender ── */
                <motion.div
                  key="picker-gender"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3"
                >
                  <p className="text-xs text-white/35 uppercase tracking-widest mb-1 font-medium text-center">
                    Who&apos;s wearing it?
                  </p>
                  {(["Women", "Men"] as const).map((g) => (
                    <motion.button
                      key={g}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setPickerGender(g); setPickerStep("models"); }}
                      className="group flex items-center justify-between w-full px-5 py-4 rounded-xl border border-[rgba(192,192,192,0.12)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(192,192,192,0.4)] hover:bg-[rgba(255,255,255,0.06)] transition-all duration-200 cursor-pointer"
                    >
                      <span className="text-[15px] font-semibold text-white/80 group-hover:text-white transition-colors">{g}</span>
                      <svg className="w-4 h-4 text-white/25 group-hover:text-white/60 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </motion.button>
                  ))}
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-px bg-[rgba(192,192,192,0.08)]" />
                    <span className="text-[9px] text-white/20 uppercase tracking-widest">or use your photo</span>
                    <div className="flex-1 h-px bg-[rgba(192,192,192,0.08)]" />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={handlePhotoUpload}
                    className="group flex items-center gap-3 w-full rounded-xl border border-dashed border-[rgba(192,192,192,0.3)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(192,192,192,0.6)] hover:bg-[rgba(255,255,255,0.07)] px-4 py-3 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.07)] group-hover:bg-[rgba(255,255,255,0.12)] transition-colors flex-shrink-0">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] font-semibold text-white leading-tight">Upload Your Photo</p>
                      <p className="text-[10px] text-white/45 mt-0.5">Auto-detects gender</p>
                    </div>
                  </motion.button>
                </motion.div>

              ) : (

                /* ── Step 2: 2 model cards ── */
                <motion.div
                  key={`picker-models-${pickerGender}`}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <button
                      onClick={() => setPickerStep("gender")}
                      className="flex items-center gap-1 text-white/40 hover:text-white/80 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                      <span className="text-[11px] font-medium">Back</span>
                    </button>
                    <p className="text-xs text-white/35 uppercase tracking-widest font-medium ml-auto">
                      Pick a model
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {WTW_PICKER_MODELS[pickerGender ?? "Men"].map((model, i) => (
                      <motion.button
                        key={model.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: i * 0.07 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleModelPick(pickerGender ?? "Men", model.src)}
                        className="group relative rounded-xl overflow-hidden border border-[rgba(192,192,192,0.12)] hover:border-[rgba(192,192,192,0.45)] transition-all duration-200 cursor-pointer"
                      >
                        <div className="relative w-full h-[160px]">
                          <Image src={model.src} alt="model" fill unoptimized className="object-cover object-top" sizes="160px" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
                        </div>
                      </motion.button>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={handlePhotoUpload}
                    className="group flex items-center gap-3 w-full rounded-xl border border-dashed border-[rgba(192,192,192,0.3)] bg-[rgba(255,255,255,0.03)] hover:border-[rgba(192,192,192,0.6)] hover:bg-[rgba(255,255,255,0.07)] px-4 py-3 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[rgba(255,255,255,0.07)] group-hover:bg-[rgba(255,255,255,0.12)] transition-colors flex-shrink-0">
                      <Upload className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-[13px] font-semibold text-white leading-tight">Upload Your Photo</p>
                      <p className="text-[10px] text-white/45 mt-0.5">Auto-detects gender</p>
                    </div>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
      )}

      <AnimatePresence>
        {loading && !showModelPicker && !results && !wtwLightFlow && (
          <motion.div
            key="loading-block"
            className="mt-6"
            exit={{ x: 90, opacity: 0, transition: { duration: 0.45, ease: [0.4, 0, 1, 1] } }}
          >
            {selectedModelSrc ? (
              <div className="relative max-w-[280px] mx-auto">
                {/* Inner div keeps overflow-hidden for image rounded corners */}
                <div className="rounded-2xl overflow-hidden border border-[rgba(192,192,192,0.15)]">
                  <motion.img
                    src={selectedModelSrc}
                    alt="Selected model"
                    className="w-full h-auto block"
                    animate={{
                      filter: [
                        "blur(6px) brightness(0.75)",
                        "blur(2px) brightness(1.08)",
                        "blur(6px) brightness(0.75)",
                      ],
                      scale: [1.05, 1.07, 1.05],
                    }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  />
                  {/* Loading pill overlay at the top of the image */}
                  <div className="absolute inset-x-0 top-0 flex justify-center pt-4 z-10">
                    <div
                      className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10"
                      style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(10px)" }}
                    >
                      <motion.span
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        className="block w-1.5 h-1.5 rounded-full bg-[#c0c0c0] shrink-0"
                      />
                      <span className="text-[11px] text-white/70 font-medium whitespace-nowrap">
                        {tryOnStage ?? "Generating try-on…"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Product cards overlaid over the blurred image, outside overflow-hidden so they can slide from sides */}
                <AnimatePresence>
                  {productItems.length > 0 && (
                    <motion.div
                      key="overlay-cards"
                      className="absolute inset-x-2 bottom-2 z-20 flex flex-col gap-1"
                      variants={OVERLAY_CONTAINER_VARIANTS}
                      initial="hidden"
                      animate="show"
                    >
                      {productItems.map((item, i) => (
                        <motion.div
                          key={i}
                          variants={OVERLAY_CARD_VARIANTS(i)}
                          className="relative"
                        >
                          {item.productLink ? (
                            <a
                              href={item.productLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-white/10 bg-[rgba(10,10,10,0.78)] hover:bg-[rgba(20,20,20,0.85)] hover:border-white/20 transition-all cursor-pointer"
                              style={{ backdropFilter: "blur(8px)" }}
                            >
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/[0.06]"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-white/5 shrink-0 flex items-center justify-center">
                                  <span className="text-[8px] font-bold text-white/20 uppercase">{item.category.slice(0, 1)}</span>
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-semibold text-white/80 leading-tight line-clamp-1">{item.name}</p>
                                <p className="text-[8px] text-white/30 uppercase tracking-wide truncate">{item.category}</p>
                              </div>
                            </a>
                          ) : (
                            <div
                              className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-white/10 bg-[rgba(10,10,10,0.78)]"
                              style={{ backdropFilter: "blur(8px)" }}
                            >
                              {item.imageUrl ? (
                                <img
                                  src={item.imageUrl}
                                  alt={item.name}
                                  className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/[0.06]"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-white/5 shrink-0 flex items-center justify-center">
                                  <span className="text-[8px] font-bold text-white/20 uppercase">{item.category.slice(0, 1)}</span>
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-semibold text-white/80 leading-tight line-clamp-1">{item.name}</p>
                                <p className="text-[8px] text-white/30 uppercase tracking-wide truncate">{item.category}</p>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="text-center text-white/35 text-xs uppercase tracking-widest">
                {tryOnStage ?? "Generating..."}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Chip-specific outfit suggestions ─────────────────────── */}
      <AnimatePresence mode="wait">
        {chipResults && !results && (
          <motion.div
            key={`${activeChip}-${gender}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <p className="text-xs text-white/35 uppercase tracking-widest mb-4 font-medium">
              {gender}&rsquo;s outfit ideas · {activeChip}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {chipResults.map((outfit, i) => (
                <motion.div
                  key={outfit.name}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.07 }}
                  className="p-4 rounded-xl border border-[rgba(192,192,192,0.14)] bg-[rgba(255,255,255,0.04)]
                    hover:border-[rgba(192,192,192,0.28)] transition-colors group"
                >
                  <p className="text-white font-semibold text-sm mb-4 pb-3 border-b border-[rgba(192,192,192,0.1)]">
                    {outfit.name}
                  </p>
                  <div className="flex flex-col gap-2.5 mb-4">
                    <OutfitRow label="Top" value={outfit.top} />
                    <OutfitRow label="Bottom" value={outfit.bottom} />
                    <OutfitRow label="Shoes" value={outfit.shoes} />
                    <OutfitRow label="Accessories" value={outfit.accessories} />
                  </div>
                  <a
                    href="/download"
                    className="text-[11px] text-[#c0c0c0] font-medium group-hover:text-white transition-colors"
                  >
                    Try On →
                  </a>
                </motion.div>
              ))}
            </div>

                    <div className="mt-8 text-center">
              <p className="text-white/55 text-sm mb-1 leading-snug">
                See it on you — not a hanger
              </p>
              <p className="text-white/30 text-xs mb-6 leading-relaxed">
                Upload your photo and try any outfit instantly.
              </p>
              <a
                href="/download"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-black text-sm font-semibold rounded-full
                  shadow-[0_2px_16px_rgba(255,255,255,0.28),0_1px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]
                  hover:shadow-[0_4px_24px_rgba(255,255,255,0.45)] hover:scale-[1.05] hover:-translate-y-px
                  active:scale-[0.97] transition-all duration-200"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                Download App Free
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Custom query results ──────────────────────────────────── */}
      <AnimatePresence>
        {results && !wtwLightFlow && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={lightTheme ? "mt-8 bg-[#0d0d0d] rounded-3xl p-6" : "mt-8"}
          >
            <p className="text-xs text-white/35 uppercase tracking-widest mb-4 font-medium">
              {gender}&rsquo;s outfit ideas for &ldquo;{query}&rdquo;
            </p>

            {tryOnFinalImageUrl && (
              <motion.div
                className={`mb-8 ${productItems.length > 0 ? "flex gap-4 items-start" : "flex justify-center"}`}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={`relative group cursor-pointer shrink-0 ${productItems.length > 0 ? "w-[55%]" : "w-full max-w-[300px]"}`}>
                  {/* Ambient glow behind card */}
                  <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-white/8 via-[rgba(180,180,255,0.06)] to-transparent blur-2xl pointer-events-none transition-opacity duration-500 group-hover:opacity-150" />
                  {/* Animated shimmer border */}
                  <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-br from-white/20 via-white/5 to-white/12 pointer-events-none" />

                  {/* Glass card */}
                  <div
                    className="relative rounded-3xl overflow-hidden border border-white/10 bg-[rgba(255,255,255,0.03)]"
                    style={{ boxShadow: "0 12px 48px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(255,255,255,0.07), inset 0 1px 0 rgba(255,255,255,0.08)" }}
                  >
                    {/* Top badge */}
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 border border-white/10"
                      style={{ backdropFilter: "blur(12px)" }}>
                      <Sparkles className="w-2.5 h-2.5 text-white/60" />
                      <span className="text-[9px] font-semibold text-white/60 tracking-[0.15em] uppercase">Your Look</span>
                    </div>

                    {/* Image */}
                    <img
                      src={tryOnFinalImageUrl}
                      alt="Generated try-on preview"
                      className={`w-full h-auto block transition-all duration-700 ${
                        showAuthGate ? "filter blur-md md:blur-lg scale-105" : "group-hover:scale-[1.02]"
                      }`}
                      loading="lazy"
                    />

                    {/* Bottom glass overlay */}
                    {!showAuthGate && (
                      <div className="absolute bottom-0 inset-x-0 px-4 pt-10 pb-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent">
                        <p className="text-[9px] text-white/40 uppercase tracking-[0.14em] mb-0.5">AI Try-On</p>
                        <p className="text-[11px] font-medium text-white/80 truncate">{query}</p>
                      </div>
                    )}

                    {/* Google sign-in overlay directly on top of result image alone */}
                    <AnimatePresence>
                      {showAuthGate && (
                        <AuthGate
                          onSignIn={handleGateSignIn}
                          busy={gateBusy}
                          error={gateError}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {productItems.length > 0 && (
                  <div className="flex-1 flex flex-col gap-2 min-w-0">
                    <p className="text-[9px] text-white/25 uppercase tracking-widest mb-1 font-medium">
                      Items tried on
                    </p>
                    {productItems.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ x: 30, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.4, delay: 0.3 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <ProductCard
                          item={item}
                          lightTheme={lightTheme}
                          onClick={() => {
                            console.log("Product card clicked:", JSON.stringify(item, null, 2));
                            if (item.productLink) {
                              console.log("Opening product link:", item.productLink);
                              window.open(item.productLink, "_blank");
                            } else {
                              console.warn("No product link available for this item");
                            }
                          }}
                        />
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {tryOnError && (
              <p className="text-center text-[11px] text-red-400/90 mb-4">
                {tryOnError}
              </p>
            )}


                    <div className="mt-8 text-center">
              <p className="text-white/55 text-sm mb-1 leading-snug">
                See it on you — not a hanger
              </p>
              <p className="text-white/30 text-xs mb-6 leading-relaxed">
                Upload your photo and try any outfit instantly.
              </p>
              <a
                href="/download"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-black text-sm font-semibold rounded-full
                  shadow-[0_2px_16px_rgba(255,255,255,0.28),0_1px_4px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]
                  hover:shadow-[0_4px_24px_rgba(255,255,255,0.45)] hover:scale-[1.05] hover:-translate-y-px
                  active:scale-[0.97] transition-all duration-200"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                Download App Free
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!hasAnyResults && !loading && !alwaysShowPicker && (
        <p className="text-center text-white/20 text-xs mt-5">
          Powered by Slidez AI &middot; Free to use
        </p>
      )}

    </div>
  );
}
