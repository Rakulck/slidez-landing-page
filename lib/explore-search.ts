/**
 * Query planning and record mapping for /explore. Pure and import-free so it can be unit tested
 * (lib/__tests__/explore-search.test.mjs) and is only ever bundled into the server route.
 *
 * It mirrors the mobile app's Style Search so the two surfaces agree:
 *   lib/features/inspiration_feed/services/inspiration_search_taxonomy.dart
 *
 * Verified against the live `inspirations` index (2026-12-13). Filterable attributes there are
 * active, eligible, season, gender, outfitAudience, source.platform and hasPinterestSaveCount;
 * tags.occasions / tags.aesthetics / tags.colors are searchable facets. `readyToStyle` is NOT a
 * facet (filtering on it silently returns 0 hits), so it is never used in a filter.
 */

export const PAGE_SIZE = 30;
/** The index's paginationLimitedTo: Algolia returns nothing past this many hits per query. */
export const PAGINATION_CAP = 1000;
export const MAX_QUERY_LENGTH = 100;
export const MAX_PAGE = 70; // 66 is the deepest real page (two lists of 15 per page, 1000 hits each)

export type AudienceFilter = "all" | "women" | "men";

/** Explore tab -> tags.occasions value. Same mapping as the mobile Explore tabs; "For You" has none. */
export const OCCASION_FACETS: Record<string, string> = {
  Work: "office",
  "Date Night": "date_night",
  Weekend: "smart_casual",
  Travel: "vacation",
  Events: "formal",
  Casual: "casual",
  "Going Out": "going_out",
};

/** Looks are tagged womenswear / menswear / unisex; choosing an audience also shows unisex. */
const AUDIENCE_VALUES: Record<"women" | "men", string[]> = {
  women: ["womenswear", "unisex"],
  men: ["menswear", "unisex"],
};

/* ── query understanding ─────────────────────────────────────── */

const GENERIC_TOKENS = new Set([
  "a", "an", "and", "clothes", "clothing", "find", "for", "help", "i", "ideas", "inspiration",
  "inspirations", "like", "look", "looks", "me", "my", "of", "outfit", "outfits", "please",
  "recommend", "should", "something", "style", "suggest", "the", "this", "to", "wear", "wearing",
  "what", "with",
]);

const AESTHETICS = new Set([
  "casual", "formal", "business_casual", "smart_casual", "sporty", "athletic", "streetwear",
  "elegant", "bohemian", "vintage", "minimalist", "edgy", "preppy", "romantic", "grunge",
  "casual_chic", "classic", "resort", "athleisure", "workwear", "quiet_luxury", "power_dressing",
  "glam", "cozy",
]);

const AESTHETIC_ALIASES: Record<string, string> = {
  boho: "bohemian",
  "boho chic": "bohemian",
  "bohemian chic": "bohemian",
  "minimalist fashion": "minimalist",
  minimal: "minimalist",
  "old money": "classic",
  "quiet luxury": "quiet_luxury",
  "power dressing": "power_dressing",
  glamorous: "glam",
  statement: "glam",
  "cozy casual": "cozy",
  "cozy chic": "cozy",
};

/** Phrases that mean an occasion. (The app also folds "formal" into "wedding"; here "formal" stays "formal",
 *  which is what the Events tab filters on.) */
const OCCASION_ALIASES: { phrases: string[]; value: string }[] = [
  { phrases: ["date night", "date-night", "date_night", "datenight"], value: "date_night" },
  { phrases: ["smart casual", "smart-casual", "smart_casual"], value: "smart_casual" },
  { phrases: ["going out", "going-out", "going_out", "party"], value: "going_out" },
  { phrases: ["work", "office"], value: "office" },
  { phrases: ["wedding"], value: "wedding" },
  { phrases: ["formal"], value: "formal" },
];

const SEASON_PHRASES: Record<string, string> = {
  winter: "winter",
  fall: "fall",
  autumn: "fall",
  spring: "spring",
  summer: "summer",
};

const AUDIENCE_PHRASES: Record<string, "men" | "women"> = {
  "men's": "men",
  mens: "men",
  menswear: "men",
  "for men": "men",
  "for him": "men",
  male: "men",
  men: "men",
  "women's": "women",
  womens: "women",
  womenswear: "women",
  "for women": "women",
  "for her": "women",
  female: "women",
  women: "women",
};

export type SearchPlan = {
  /** What is left to match as text once taxonomy words are turned into filters. */
  text: string;
  occasions: string[];
  aesthetics: string[];
  seasons: string[];
  audience: "men" | "women" | null;
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phraseRe = (phrase: string) => new RegExp(`(^|\\s)${escapeRe(phrase)}(?=\\s|$)`, "gi");

function normalizeAesthetic(raw: string): string | null {
  const phrase = raw.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  if (!phrase) return null;
  if (AESTHETIC_ALIASES[phrase]) return AESTHETIC_ALIASES[phrase];
  const snake = phrase.replace(/ /g, "_");
  return AESTHETICS.has(snake) ? snake : null;
}

/** Cleans what the visitor typed: control characters out, whitespace collapsed, length capped. */
export function cleanQuery(raw: unknown): string {
  if (typeof raw !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return raw.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

/** Turns natural language ("men's fall jackets") into text plus facet filters. */
export function planQuery(raw: string): SearchPlan {
  let remaining = ` ${cleanQuery(raw).toLowerCase().replace(/[?!.,;:]+/g, " ").replace(/\s+/g, " ").trim()} `;

  const occasions: string[] = [];
  const aesthetics: string[] = [];
  const seasons: string[] = [];
  const audiences: ("men" | "women")[] = [];

  const aliases = [...OCCASION_ALIASES].sort(
    (a, b) => Math.max(...b.phrases.map((p) => p.length)) - Math.max(...a.phrases.map((p) => p.length))
  );
  for (const alias of aliases) {
    let matched = false;
    for (const phrase of [...alias.phrases].sort((a, b) => b.length - a.length)) {
      const re = phraseRe(phrase);
      if (re.test(remaining)) {
        remaining = remaining.replace(phraseRe(phrase), " ");
        matched = true;
      }
    }
    if (matched) occasions.push(alias.value);
  }

  for (const [phrase, who] of Object.entries(AUDIENCE_PHRASES).sort((a, b) => b[0].length - a[0].length)) {
    if (phraseRe(phrase).test(remaining)) {
      remaining = remaining.replace(phraseRe(phrase), " ");
      audiences.push(who);
    }
  }

  for (const [phrase, season] of Object.entries(SEASON_PHRASES)) {
    if (phraseRe(phrase).test(remaining)) {
      remaining = remaining.replace(phraseRe(phrase), " ");
      seasons.push(season);
    }
  }

  const tokens = remaining.trim().split(/\s+/).filter(Boolean);
  const text: string[] = [];
  for (let i = 0; i < tokens.length; ) {
    const two = i + 1 < tokens.length ? `${tokens[i]} ${tokens[i + 1]}` : "";
    const twoAes = two ? normalizeAesthetic(two) : null;
    if (twoAes) {
      aesthetics.push(twoAes);
      i += 2;
      continue;
    }
    const oneAes = normalizeAesthetic(tokens[i]);
    if (oneAes) {
      aesthetics.push(oneAes);
      i += 1;
      continue;
    }
    const token = tokens[i].replace(/[^\w']+/g, "");
    if (token && !GENERIC_TOKENS.has(token)) text.push(token);
    i += 1;
  }

  const uniq = <T>(xs: T[]): T[] => [...new Set(xs)];
  const who = uniq(audiences);
  return {
    text: text.join(" ").replace(/\s+/g, " ").trim(),
    occasions: uniq(occasions),
    aesthetics: uniq(aesthetics),
    seasons: uniq(seasons),
    // "men and women" names both: that is no filter at all
    audience: who.length === 1 ? who[0] : null,
  };
}

/* ── requests ────────────────────────────────────────────────── */

export type ExploreQuery = {
  q: string;
  /** An Explore tab ("For You", "Work", ...). */
  occasion: string;
  audience: AudienceFilter;
  /** Zero-based. */
  page: number;
};

export type AlgoliaRequest = {
  query: string;
  filters: string;
  page: number;
  hitsPerPage: number;
};

const SAFE_VALUE = /^[a-z_]+$/;
const clause = (attr: string, values: string[], join: "AND" | "OR") => {
  const safe = values.filter((v) => SAFE_VALUE.test(v));
  if (!safe.length) return null;
  const parts = safe.map((v) => `${attr}:${v}`);
  return parts.length > 1 && join === "OR" ? `(${parts.join(" OR ")})` : parts.join(` ${join} `);
};

/** Every request carries active + eligible, whatever else is asked for. */
export function buildFilters(f: { occasions: string[]; aesthetics: string[]; seasons: string[]; audiences: string[] }): string {
  return [
    "active:true",
    "eligible:true",
    clause("tags.occasions", f.occasions, "AND"),
    clause("tags.aesthetics", f.aesthetics, "AND"),
    clause("season", f.seasons, "OR"),
    clause("outfitAudience", f.audiences, "OR"),
  ]
    .filter(Boolean)
    .join(" AND ");
}

/**
 * The Algolia queries behind one page of results.
 *
 * Browsing everything (no text, no audience) is split into a women's and a men's query that the
 * caller interleaves: the index orders ties by publish time, which clusters by audience (the first
 * four pages are all womenswear), and each query can only page 1000 deep. Two queries give a mixed
 * feed and reach every look. Unisex goes in the women's query only, so nothing repeats.
 */
export function buildRequests(input: ExploreQuery): AlgoliaRequest[] {
  const plan = planQuery(input.q);
  const tab = OCCASION_FACETS[input.occasion];
  const occasions = [...new Set([...(tab ? [tab] : []), ...plan.occasions])];
  const common = { occasions, aesthetics: plan.aesthetics, seasons: plan.seasons };

  // the toggle wins over audience words in the text; with the toggle on "All", the text decides
  const chosen = input.audience !== "all" ? input.audience : plan.audience;
  if (chosen) {
    return [
      {
        query: plan.text,
        filters: buildFilters({ ...common, audiences: AUDIENCE_VALUES[chosen] }),
        page: input.page,
        hitsPerPage: PAGE_SIZE,
      },
    ];
  }

  if (!plan.text) {
    const half = PAGE_SIZE / 2;
    return [
      { query: "", filters: buildFilters({ ...common, audiences: AUDIENCE_VALUES.women }), page: input.page, hitsPerPage: half },
      { query: "", filters: buildFilters({ ...common, audiences: ["menswear"] }), page: input.page, hitsPerPage: half },
    ];
  }

  return [{ query: plan.text, filters: buildFilters({ ...common, audiences: [] }), page: input.page, hitsPerPage: PAGE_SIZE }];
}

/* ── records -> looks ────────────────────────────────────────── */

export type AlgoliaHit = {
  objectID?: unknown;
  imageUrl?: unknown;
  imageWidth?: unknown;
  imageHeight?: unknown;
  title?: unknown;
  outfitPairTitle?: unknown;
  /** Written by the image analysis for newer looks; older records do not have it. */
  imageAlt?: unknown;
  outfitFormula?: unknown;
  stylingSummary?: unknown;
  outfitAudience?: unknown;
  gender?: unknown;
  season?: unknown;
  tags?: unknown;
};

export type AlgoliaPage = { hits: AlgoliaHit[]; nbHits: number; nbPages: number; page: number; hitsPerPage: number };

/** The shape /api/explore/looks sends; `Look` in lib/explore-looks.ts is this. */
export type ExploreLook = {
  id: string;
  src: string;
  w: number;
  h: number;
  /** True when the record carried real image dimensions; otherwise w/h are a placeholder until the image loads. */
  sized: boolean;
  caption: string;
  alt: string;
  audience: "women" | "men";
  unisex: boolean;
  occasions: string[];
  styles: string[];
  tags: string[];
  garments?: string[];
  stylingPrompt?: string;
};

/** Placeholder 2:3 portrait (Pinterest's usual outfit crop) until the real size is known. */
const PLACEHOLDER = { w: 736, h: 1104 };
const MAX_GARMENTS = 8;
const MAX_PROMPT = 300;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean) : [];
const humanize = (v: string) => {
  const t = v.replace(/_/g, " ").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : t;
};

const OCCASION_LABELS: Record<string, string> = {
  office: "Work",
  vacation: "Travel",
  going_out: "Going out",
  date_night: "Date night",
  smart_casual: "Smart casual",
};
export const occasionLabel = (facet: string) => OCCASION_LABELS[facet] ?? humanize(facet);

function httpsUrl(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** "Boxy Jacket & Plaid Mini Skirt", for records without a saved title. */
function titleFromFormula(pieces: string[]): string {
  const [a, b] = pieces;
  if (a && b) return `${a} & ${b}`;
  return a ?? "";
}

/** A prompt the AI Stylist can start from: the record's own styling summary when it fits, else null. */
function promptFromSummary(summary: string): string | undefined {
  const text = summary.replace(/\s+/g, " ").trim();
  if (!text) return undefined;
  if (text.length <= MAX_PROMPT) return text;
  const cut = text.slice(0, MAX_PROMPT);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "));
  return end > 60 ? cut.slice(0, end + 1) : undefined;
}

/* ── alt text ────────────────────────────────────────────────────
 * Order of preference: the record's saved `imageAlt` (written by the image analysis for newer
 * looks) -> a sentence built here from the saved garment labels, with a color read from the saved
 * styling summary only where it sits unambiguously in front of that garment -> the saved
 * garment-pair title -> "Outfit photo." No model is called. The raw Pinterest `title` is never
 * used: it is a keyword string, not a description of the photo.
 */

const MAX_ALT = 200;
const MIN_SAVED_ALT = 8;

/* ── garment roles, by the last word of the saved label ─────── */

const OUTER = new Set([
  "jacket", "coat", "blazer", "cardigan", "hoodie", "vest", "bomber", "shacket", "overshirt",
  "puffer", "overcoat", "parka", "anorak", "windbreaker", "gilet", "poncho", "cape",
]);
const TOP = new Set([
  "tee", "shirt", "sweater", "tank", "polo", "blouse", "top", "turtleneck", "bodysuit", "camisole",
  "sweatshirt", "henley", "jersey", "pullover", "tunic", "bralette",
]);
const DRESS = new Set(["dress", "jumpsuit", "romper", "overalls", "playsuit", "one-piece"]);
const BOTTOM = new Set([
  "jeans", "trousers", "pants", "shorts", "skirt", "chinos", "joggers", "sweatpants", "leggings",
  "slacks", "culottes", "skort", "cargos",
]);
const SHOES = new Set([
  "sneakers", "boots", "loafers", "sandals", "heels", "flats", "shoes", "mules", "oxfords", "pumps",
  "slides", "trainers", "clogs", "espadrilles",
]);
const PLURAL = new Set([...BOTTOM, ...SHOES].filter((w) => w !== "skirt" && w !== "skort"));
PLURAL.add("overalls");

type Role = "outer" | "top" | "dress" | "bottom" | "shoes" | "other";

function roleOf(head: string): Role {
  if (OUTER.has(head)) return "outer";
  if (TOP.has(head)) return "top";
  if (DRESS.has(head)) return "dress";
  if (BOTTOM.has(head)) return "bottom";
  if (SHOES.has(head)) return "shoes";
  return "other";
}

/* ── colors ─────────────────────────────────────────────────── */

const BASE_COLORS = new Set([
  "black", "white", "ivory", "cream", "beige", "tan", "camel", "khaki", "brown", "chocolate", "taupe",
  "grey", "gray", "charcoal", "silver", "gold", "navy", "blue", "red", "burgundy", "maroon", "wine",
  "pink", "blush", "orange", "rust", "yellow", "mustard", "green", "olive", "sage", "teal", "purple",
  "lavender", "lilac", "coral", "mint", "turquoise", "cobalt", "plum", "mauve", "oatmeal", "stone",
]);
const SHADES = new Set(["light", "dark", "pale", "deep", "bright", "soft", "dusty", "medium"]);

/** Words that end the stretch in front of a garment name that can describe it. */
const STOP = new Set([
  ",", ".", ";", ":", "a", "an", "the", "with", "and", "in", "over", "under", "of", "to", "into",
  "by", "paired", "worn", "layered", "tucked", "featuring", "plus", "or", "for", "on", "beneath",
  "complemented", "completed", "finished", "style", "me",
]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/t-?shirts?/g, "tee")
    .replace(/[-/]/g, " ")
    .replace(/([,.;:])/g, " $1 ")
    .split(/\s+/)
    .filter(Boolean);
}

/** True when a saved label already names a color ("White Tee", "Off White Sneakers"). */
function labelColor(words: string[]): boolean {
  return words.some((w) => BASE_COLORS.has(w));
}

/** The color directly in front of `noun` in the summary, or null when absent or ambiguous. */
function colorFor(noun: string, summary: string[]): string | null {
  const at: number[] = [];
  summary.forEach((t, i) => {
    if (t === noun) at.push(i);
  });
  if (at.length !== 1) return null; // zero: not mentioned; two or more: cannot tell which is which
  const i = at[0];
  const window: string[] = [];
  for (let j = i - 1; j >= 0 && window.length < 5; j--) {
    if (STOP.has(summary[j])) break;
    window.unshift(summary[j]);
  }
  for (let j = window.length - 1; j >= 0; j--) {
    if (!BASE_COLORS.has(window[j])) continue;
    const base = window[j];
    if (base === "white" && window[j - 1] === "off") return "off white";
    if (j > 0 && SHADES.has(window[j - 1])) return `${window[j - 1]} ${base}`;
    return base;
  }
  return null;
}

/* ── sentence ───────────────────────────────────────────────── */

const HYPHENATE: Array<[RegExp, string]> = [
  [/\bwide leg\b/g, "wide-leg"],
  [/\blow top\b/g, "low-top"],
  [/\bhigh top\b/g, "high-top"],
  [/\bpointed toe\b/g, "pointed-toe"],
  [/\bclosed toe\b/g, "closed-toe"],
  [/\bround toe\b/g, "round-toe"],
  [/\bopen toe\b/g, "open-toe"],
  [/\bhigh waisted\b/g, "high-waisted"],
  [/\bcolor block\b/g, "color-block"],
  [/\blace up\b/g, "lace-up"],
  [/\bstraight leg\b/g, "straight-leg"],
];

function phrase(label: string, color: string | null): string {
  let words = label.toLowerCase().replace(/\s+/g, " ").trim();
  if (color) words = `${color} ${words}`;
  for (const [re, to] of HYPHENATE) words = words.replace(re, to);
  return words.replace(/\b([\w-]+) \1\b/g, "$1"); // "cargo shorts shorts" -> "cargo shorts"
}

const withArticle = (p: string) => {
  const head = p.split(" ").pop() ?? "";
  if (PLURAL.has(head)) return p;
  return `${/^[aeiou]/.test(p) ? "an" : "a"} ${p}`;
};

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

const sentence = (s: string) => {
  const t = s.trim();
  return t ? `${t[0].toUpperCase()}${t.slice(1)}.` : "";
};

/**
 * One sentence about the main visible garments, from saved labels ("Boxy Hoodie", "White Tee", ...).
 * Accessories are left out on purpose. Returns "" when no main garment is known.
 */
export function altFromGarments(formula: string[], summary = ""): string {
  const prose = tokens(summary);
  const seen = new Set<string>();
  const labels = formula.filter((l) => {
    const k = l.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const headCount = new Map<string, number>();
  const heads = labels.map((l) => (l.toLowerCase().trim().split(/\s+/).pop() ?? ""));
  heads.forEach((h) => headCount.set(h, (headCount.get(h) ?? 0) + 1));

  const byRole: Record<Role, string[]> = { outer: [], top: [], dress: [], bottom: [], shoes: [], other: [] };
  labels.forEach((label, i) => {
    const head = heads[i];
    const words = label.toLowerCase().split(/\s+/);
    // A color is only borrowed from the summary when this is the one piece with that name.
    const color = !labelColor(words) && headCount.get(head) === 1 ? colorFor(head, prose) : null;
    byRole[roleOf(head)].push(phrase(label, color));
  });

  const outer = byRole.outer[0];
  const tops = byRole.top.slice(0, 2);
  const dress = byRole.dress[0];
  const bottom = byRole.bottom[0];
  const shoes = byRole.shoes[0];

  const under = dress ? withArticle(dress) : tops.map(withArticle).join(" and ");
  const upper = outer && under ? `${outer} over ${under}` : outer || (dress ? dress : tops.join(" and "));
  const rest = [bottom, shoes].filter(Boolean) as string[];

  if (!upper && rest.length === 0) return "";
  if (!upper) return sentence(joinList(rest));
  return sentence(rest.length ? `${upper}, with ${joinList(rest)}` : upper);
}

/** A saved `imageAlt` is used only when it reads like a description rather than a stub. */
export function cleanSavedAlt(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const t = raw.replace(/\s+/g, " ").replace(/^["'\s]+|["'\s]+$/g, "");
  if (t.length < MIN_SAVED_ALT || t.length > MAX_ALT) return "";
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

export type AltInput = {
  imageAlt?: unknown;
  formula: string[];
  summary?: string;
  pairTitle?: string;
};

/** The alt text for one outfit photo. Always non-empty. */
export function outfitAlt({ imageAlt, formula, summary = "", pairTitle = "" }: AltInput): string {
  const saved = cleanSavedAlt(imageAlt);
  if (saved) return saved;
  const built = altFromGarments(formula, summary);
  if (built) return built.slice(0, MAX_ALT);
  const title = pairTitle.replace(/\s*&\s*/g, " and ").trim();
  if (title) return sentence(title.toLowerCase()).slice(0, MAX_ALT);
  const [a, b] = formula;
  if (a && b) return sentence(`${a} and ${b}`.toLowerCase());
  if (a) return sentence(a.toLowerCase());
  return "Outfit photo.";
}

/** Maps one Algolia record to a Look. Returns null when the record cannot be shown (no id or no usable image). */
export function hitToLook(hit: AlgoliaHit): ExploreLook | null {
  const id = str(hit.objectID);
  const src = httpsUrl(hit.imageUrl);
  if (!id || !src) return null;

  const formula = strList(hit.outfitFormula);
  const garments = [...new Set(formula)].slice(0, MAX_GARMENTS);
  const caption = str(hit.outfitPairTitle) || str(hit.title) || titleFromFormula(formula) || "Outfit inspiration";

  const audienceValue = str(hit.outfitAudience);
  const unisex = audienceValue === "unisex";
  const gender = str(hit.gender).toLowerCase();
  const audience: "women" | "men" =
    audienceValue === "menswear" ? "men" : audienceValue === "womenswear" ? "women" : gender === "male" ? "men" : "women";

  const tags = hit.tags && typeof hit.tags === "object" ? (hit.tags as Record<string, unknown>) : {};
  const occasions = strList(tags.occasions).map(occasionLabel);
  const season = str(hit.season);
  const styles = [...strList(tags.aesthetics).map(humanize), ...(season ? [humanize(season)] : [])];

  const w = Number(hit.imageWidth);
  const h = Number(hit.imageHeight);
  const sized = Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0;

  const alt = outfitAlt({
    imageAlt: hit.imageAlt,
    formula,
    summary: str(hit.stylingSummary),
    pairTitle: str(hit.outfitPairTitle),
  });

  return {
    id,
    src,
    w: sized ? w : PLACEHOLDER.w,
    h: sized ? h : PLACEHOLDER.h,
    sized,
    caption,
    alt,
    audience,
    unisex,
    occasions,
    styles,
    tags: [...styles.map((s) => s.toLowerCase()), ...occasions.map((o) => o.toLowerCase())],
    ...(garments.length ? { garments } : {}),
    ...(promptFromSummary(str(hit.stylingSummary)) ? { stylingPrompt: promptFromSummary(str(hit.stylingSummary)) } : {}),
  };
}

/** Interleaves result lists (a, b, a, b, ...) and drops repeats, so one page mixes audiences. */
export function mergePages(pages: AlgoliaPage[]): { looks: ExploreLook[]; total: number; hasMore: boolean } {
  const seen = new Set<string>();
  const looks: ExploreLook[] = [];
  const longest = Math.max(0, ...pages.map((p) => p.hits.length));
  for (let i = 0; i < longest; i++) {
    for (const p of pages) {
      const look = p.hits[i] ? hitToLook(p.hits[i]) : null;
      if (look && !seen.has(look.id)) {
        seen.add(look.id);
        looks.push(look);
      }
    }
  }
  const total = pages.reduce((n, p) => n + (p.nbHits || 0), 0);
  const hasMore = pages.some((p) => p.page + 1 < p.nbPages && (p.page + 1) * p.hitsPerPage < PAGINATION_CAP);
  return { looks, total, hasMore };
}

/* ── page URLs and image sources (server-rendered first batch) ── */

const AUDIENCE_PARAM = new Set(["women", "men"]);

export type ExploreParams = {
  q: string;
  occasion: string;
  audience: AudienceFilter;
  page: number;
  /** A look to open in the sheet, from /explore?look=<id>. */
  look: string;
};

type RawParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads /explore's query string the way the client does; anything unrecognised falls back to the default. */
export function parseExploreParams(raw: RawParams): ExploreParams {
  const o = one(raw.o);
  const a = one(raw.a);
  const page = /^\d{1,3}$/.test(one(raw.page)) ? Number(one(raw.page)) : 0;
  const look = one(raw.look).trim();
  return {
    q: cleanQuery(one(raw.q)),
    occasion: Object.hasOwn(OCCASION_FACETS, o) ? o : "For You",
    audience: AUDIENCE_PARAM.has(a) ? (a as AudienceFilter) : "all",
    page: Math.min(page, MAX_PAGE),
    look: look.length <= 200 ? look : "",
  };
}

/** /explore with the given state in its query string. The default view is plain /explore. */
export function exploreHref({ q, occasion, audience, page, look }: Partial<ExploreParams>): string {
  const u = new URLSearchParams();
  if (q) u.set("q", q);
  if (occasion && occasion !== "For You") u.set("o", occasion);
  if (audience && audience !== "all") u.set("a", audience);
  if (page && page > 0) u.set("page", String(page));
  if (look) u.set("look", look);
  const qs = u.toString();
  return qs ? `/explore?${qs}` : "/explore";
}

/**
 * Responsive sources for a Pinterest image: i.pinimg.com serves the same file at 236, 474 and 736
 * pixels wide under /236x/, /474x/ and /736x/. Other hosts get no srcset.
 */
export function imageSources(src: string): { srcSet?: string } {
  const m = /^(https:\/\/i\.pinimg\.com\/)(?:236x|474x|736x)(\/.+)$/.exec(src);
  if (!m) return {};
  return { srcSet: [236, 474, 736].map((w) => `${m[1]}${w}x${m[2]} ${w}w`).join(", ") };
}

/* ── feed rotation & seeded shuffle (mirrors mobile inspiration_feed_utils.dart) ── */

/** UTC calendar-day seed (YYYYMMDD) so the server-rendered Explore feed rotates once per day. */
export function exploreDailySeed(now: Date = new Date()): number {
  return now.getUTCFullYear() * 10000 + (now.getUTCMonth() + 1) * 100 + now.getUTCDate();
}

/** Deterministic 31-bit seed for one Explore view + page + session refresh nonce. */
export function exploreFeedRotationSeed({
  daySeed,
  refreshNonce,
  occasion,
  audience,
  page = 0,
}: {
  daySeed: number;
  refreshNonce: number;
  occasion: string;
  audience: AudienceFilter;
  page?: number;
}): number {
  const key = `${daySeed}|${refreshNonce}|${occasion || "For You"}|${audience}|${page}`;
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash & 0x7fffffff) || 1;
}

/** Deterministic Fisher-Yates shuffle matching the mobile app's LCG PRNG. */
export function applySeededShuffle<T>(items: readonly T[], seed: number): T[] {
  if (items.length <= 1) return [...items];
  const result = [...items];
  let state = (seed & 0x7fffffff) || 1;
  const next = () => {
    state = (Math.imul(1103515245, state) + 12345) & 0x7fffffff;
    return state;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = next() % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}
