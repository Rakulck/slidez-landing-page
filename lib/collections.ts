/**
 * The curated collection pages, and the search phrases that point to them. Pure and import-free
 * (unit tested in lib/__tests__/collections.test.mjs) and small enough for the Explore client bundle.
 * The looks themselves live in lib/curated-collections.ts.
 *
 * Search text and filters never become pages: a collection is a reviewed, configured path. Explore
 * keeps live search for any query and only adds a link above the results when the phrase is reliable.
 */

export type CollectionLink = {
  path: string;
  /** Link text: "See <label>". */
  label: string;
  /** Whole-word phrases (after normalising) that mean this collection. */
  aliases: string[];
  /** Who the collection is for. A men's page is not offered to someone searching women's looks. */
  audience?: "men" | "women";
};

/** Slug of the garment-led page under /outfit-inspiration. Only configured slugs exist; others 404. */
export const OUTFIT_INSPIRATION_SLUGS = ["brown-leather-jacket-outfits-men"] as const;

export const COLLECTION_LINKS: CollectionLink[] = [
  {
    path: "/date-night-outfit-ideas",
    label: "Date Night Outfit Ideas",
    aliases: ["date night", "dinner date", "date outfit", "first date outfit"],
  },
  {
    path: "/outfit-inspiration/brown-leather-jacket-outfits-men",
    label: "Brown Leather Jacket Outfits for Men",
    aliases: ["brown leather jacket"],
    audience: "men",
  },
];

const normalise = (s: string) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/**
 * The collection a search phrase belongs to, or null. A phrase matches when it contains an alias as
 * whole words ("brown leather jacket with black jeans" matches "brown leather jacket"; "leather
 * jacket" alone does not). `audience` is the Explore audience filter.
 */
export function matchCollection(query: string, audience: "all" | "women" | "men" = "all"): CollectionLink | null {
  const q = normalise(query);
  if (q.trim() === "") return null;
  for (const c of COLLECTION_LINKS) {
    if (c.audience && audience !== "all" && audience !== c.audience) continue;
    if (c.aliases.some((a) => q.includes(normalise(a)))) return c;
  }
  return null;
}
