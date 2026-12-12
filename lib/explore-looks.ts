/**
 * Data seam for /explore.
 *
 * `fetchLooks()` is a stand-in over a sample set of 26 looks. Swap its body for the real
 * inspiration service; the page only needs it to return `Look[]` for the given filters.
 */

export type Audience = "women" | "men";

export type Look = {
  id: string;
  /** Image URL. Real data should send 2x images; the samples are small. */
  src: string;
  /** Intrinsic size, used to lay the masonry out before images load. */
  w: number;
  h: number;
  caption: string;
  audience: Audience;
  occasions: string[];
  tags: string[];
};

export type LookFilters = {
  q: string;
  occasion: string;
  audience: "all" | Audience;
};

export const FOR_YOU = "For You";
export const OCCASIONS = [FOR_YOU, "Work", "Date Night", "Weekend", "Travel", "Events", "Casual", "Going Out"] as const;

const SAMPLE: Omit<Look, "src">[] = [
  { id: "insp-1", w: 284, h: 568, caption: "Camel trench, black wide trousers", audience: "women", occasions: ["Work", "Weekend", "Travel"], tags: ["trench", "coat", "city", "autumn", "sunglasses", "neutral"] },
  { id: "look-3", w: 370, h: 755, caption: "Camel coat and ivory roll neck", audience: "women", occasions: ["Work", "Events"], tags: ["coat", "camel", "turtleneck", "winter", "tailored"] },
  { id: "insp-9", w: 243, h: 310, caption: "Tan leather jacket, black roll neck", audience: "men", occasions: ["Date Night", "Going Out"], tags: ["leather", "jacket", "turtleneck", "autumn"] },
  { id: "wide-leg", w: 640, h: 482, caption: "Bandeau top, green wide-leg trousers", audience: "women", occasions: ["Weekend", "Travel", "Going Out"], tags: ["summer", "wide leg", "green", "minimal"] },
  { id: "look-6", w: 370, h: 755, caption: "Shearling jacket, pleated mini", audience: "women", occasions: ["Date Night", "Going Out", "Weekend"], tags: ["skirt", "boots", "winter", "sherpa"] },
  { id: "insp-4", w: 284, h: 312, caption: "Linen shirt, floral swim shorts", audience: "men", occasions: ["Travel", "Weekend", "Casual"], tags: ["summer", "beach", "linen", "holiday", "vacation"] },
  { id: "insp-5", w: 220, h: 451, caption: "Leather jacket, cream trousers", audience: "women", occasions: ["Work", "Going Out", "Weekend"], tags: ["leather", "jacket", "autumn", "city"] },
  { id: "man-hoodie", w: 300, h: 620, caption: "Sage hoodie, cream trousers", audience: "men", occasions: ["Casual", "Weekend", "Travel"], tags: ["hoodie", "relaxed", "comfortable", "green"] },
  { id: "autumn-coat", w: 520, h: 545, caption: "Slip dress under a camel coat", audience: "women", occasions: ["Date Night", "Events", "Going Out"], tags: ["dress", "satin", "coat", "autumn", "evening"] },
  { id: "insp-2", w: 221, h: 381, caption: "Navy knit over a white collar", audience: "women", occasions: ["Work", "Casual"], tags: ["knit", "sweater", "olive", "preppy", "trousers"] },
  { id: "look-7", w: 370, h: 755, caption: "Bouclé jacket, knit dress, boots", audience: "women", occasions: ["Events", "Date Night", "Work"], tags: ["dress", "jacket", "boots", "winter", "polished"] },
  { id: "insp-3", w: 246, h: 383, caption: "Fleece zip and dark chinos", audience: "men", occasions: ["Weekend", "Casual", "Travel"], tags: ["fleece", "outdoor", "autumn", "sunglasses"] },
  { id: "white-shirt", w: 640, h: 482, caption: "Cropped white shirt and jeans", audience: "women", occasions: ["Casual", "Date Night"], tags: ["shirt", "denim", "jeans", "summer"] },
  { id: "look-1", w: 370, h: 755, caption: "Leather bomber and dark denim", audience: "women", occasions: ["Weekend", "Casual", "Going Out"], tags: ["leather", "jacket", "jeans", "denim", "autumn"] },
  { id: "man-leather", w: 315, h: 809, caption: "Leather jacket and raw denim", audience: "men", occasions: ["Going Out", "Date Night", "Weekend"], tags: ["leather", "jacket", "jeans", "denim"] },
  { id: "insp-6", w: 246, h: 456, caption: "Cable knit, cream trousers, tan belt", audience: "women", occasions: ["Work", "Weekend"], tags: ["knit", "sweater", "neutral", "autumn", "bag"] },
  { id: "insp-7", w: 272, h: 266, caption: "Palm-print camp shirt", audience: "men", occasions: ["Travel", "Going Out", "Casual"], tags: ["summer", "shirt", "holiday", "vacation", "print"] },
  { id: "look-0", w: 370, h: 755, caption: "White tee and beige trousers", audience: "women", occasions: ["Casual", "Weekend", "Travel"], tags: ["tee", "t-shirt", "minimal", "neutral", "summer"] },
  { id: "satin-coat", w: 520, h: 545, caption: "Satin slip and soft wool coat", audience: "women", occasions: ["Date Night", "Events"], tags: ["dress", "satin", "coat", "evening", "neutral"] },
  { id: "man-tee", w: 300, h: 620, caption: "White tee, stone trousers", audience: "men", occasions: ["Casual", "Weekend", "Travel"], tags: ["tee", "t-shirt", "minimal", "summer"] },
  { id: "insp-8", w: 231, h: 248, caption: "Black blazer and light denim", audience: "women", occasions: ["Work", "Date Night", "Going Out"], tags: ["blazer", "jeans", "denim", "sunglasses", "tailored"] },
  { id: "look-2", w: 370, h: 755, caption: "Burgundy cable knit, charcoal trousers", audience: "women", occasions: ["Work", "Weekend"], tags: ["knit", "sweater", "burgundy", "winter"] },
  { id: "transition", w: 640, h: 482, caption: "Floral dress and long cardigan", audience: "women", occasions: ["Weekend", "Travel", "Casual"], tags: ["dress", "cardigan", "autumn", "transition", "boots"] },
  { id: "man-tee-jeans", w: 583, h: 1191, caption: "Washed tee and light denim", audience: "men", occasions: ["Casual", "Weekend"], tags: ["tee", "t-shirt", "jeans", "denim", "summer"] },
  { id: "look-5", w: 370, h: 755, caption: "Short jacket over a blue roll neck", audience: "women", occasions: ["Work", "Weekend"], tags: ["jacket", "turtleneck", "trousers", "winter"] },
  { id: "look-4", w: 370, h: 755, caption: "Olive puffer over a hoodie", audience: "women", occasions: ["Travel", "Casual", "Weekend"], tags: ["puffer", "hoodie", "winter", "warm", "cold"] },
];

const LOOKS: Look[] = SAMPLE.map((x) => ({ ...x, src: `/explore/${x.id}.webp` }));

/** Stand-in for the inspiration service. Replace the body; keep the signature. */
export async function fetchLooks({ q, occasion, audience }: LookFilters): Promise<Look[]> {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return LOOKS.filter((x) => {
    if (audience !== "all" && x.audience !== audience) return false;
    if (occasion !== FOR_YOU && !x.occasions.includes(occasion)) return false;
    const hay = `${x.caption} ${x.tags.join(" ")} ${x.occasions.join(" ")} ${x.audience}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** "Style this look" opens the look screen, keeping the occasion you were filtering by. */
export const lookUrl = (id: string, occasion?: string) =>
  `/explore/${encodeURIComponent(id)}${
    occasion && occasion !== FOR_YOU ? `?o=${encodeURIComponent(occasion)}` : ""
  }`;

export const getLook = (id: string): Look | undefined => LOOKS.find((x) => x.id === id);

/* Ranking: shared tags count most, then same audience. Swap for the recommendations service. */
const score = (look: Look, x: Look) =>
  x.tags.filter((t) => look.tags.includes(t)).length * 2 + (x.audience === look.audience ? 1 : 0);

const rankedOthers = (look: Look) =>
  LOOKS.filter((x) => x.id !== look.id).sort((a, b) => score(look, b) - score(look, a));

export const getSuggestedLooks = (look: Look, occasion: string) =>
  rankedOthers(look)
    .filter((x) => x.occasions.includes(occasion))
    .slice(0, 10);

export function getSimilarLooks(look: Look) {
  const close = rankedOthers(look)
    .filter((x) => score(look, x) > 1)
    .slice(0, 15);
  return close.length ? close : rankedOthers(look).slice(0, 10);
}

export type Avatar = { id: string; audience: Audience; src: string };

/** AI avatars for "Try it on" — same model set as the AI Stylist (main branch), 2 per gender. */
export const AVATARS: Avatar[] = [
  { id: "model-brown-w", audience: "women", src: "/models/model-brown-w.png" },
  { id: "model-white-w", audience: "women", src: "/models/model-white-w.png" },
  { id: "model-white", audience: "men", src: "/models/model-white.png" },
  { id: "model-black", audience: "men", src: "/models/model-black.png" },
];

/** sessionStorage key that carries the visitor's photo to the AI Stylist. */
export const TRYON_PHOTO_KEY = "slidez.tryon.photo";
/** sessionStorage key remembering the Explore filters, for the look screen's back link. */
export const EXPLORE_SEARCH_KEY = "slidez.explore";
