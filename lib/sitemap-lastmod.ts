/**
 * Real last-modified dates for sitemap URLs (YYYY-MM-DD).
 *
 * Sitemaps used to stamp every URL with the build time (new Date()), so all URLs
 * claimed to change on every deploy. Google ignores lastmod once it proves
 * unreliable. Only list a date here when the page's content actually changed,
 * and bump it when you edit that page. A path with no entry is emitted WITHOUT
 * a lastmod, which is better than a false one.
 *
 * Seeded from git history on 2026-12-03. Markup-only changes (blog-wide download-link
 * constant swap, heading levels, href-only link repairs) are not content changes.
 * For template-driven pages (outfit pages, hub), the date reflects the page file,
 * not shared template changes.
 *
 * Rule (verified 2026-12-03 by rendering HEAD and the working tree and diffing visible text):
 * a page's date is its last git commit date, or 2026-12-03 if its rendered text differs
 * from HEAD in the uncommitted tree. Exactly four pages differ: /blog/best-ai-stylist-apps,
 * /blog/best-outfit-planner-apps, /blog/ai-outfit-recommendations,
 * /blog/how-to-match-clothes-like-a-stylist. Once committed, the commit date should match.
 * /ai-outfit-generator stays at its commit date: the examples block renders nothing while
 * GENERATOR_EXAMPLES is empty. Bump it when real examples are added.
 */
export const SITEMAP_LASTMOD: Record<string, string> = {
  "/": "2026-09-03",
  "/ai-clothes-recommender": "2026-09-09",
  "/ai-fashion-stylist": "2026-09-09",
  "/ai-outfit-generator": "2026-09-09",
  "/ai-personal-shopper": "2026-09-11",
  "/ai-stylist": "2026-06-21",
  "/ai-virtual-try-on": "2026-09-03",
  "/autumn-outfit-generator": "2026-11-05",
  "/black-jeans-outfit-ideas": "2026-06-21",
  "/blog": "2026-12-01",
  "/blog/ai-fashion-stylist-benefits": "2026-08-05",
  "/blog/ai-outfit-ideas-every-occasion": "2026-07-27",
  "/blog/ai-outfit-recommendations": "2026-12-03",
  "/blog/ai-stylist-vs-human-stylist": "2026-07-19",
  "/blog/algorithmic-fashion-recommendation-systems": "2026-08-15",
  "/blog/autumn-work-outfits": "2026-11-02",
  "/blog/best-ai-stylist-apps": "2026-12-03",
  "/blog/best-outfit-planner-apps": "2026-12-03",
  "/blog/best-outfit-planner-apps-2026": "2026-08-17",
  "/blog/best-virtual-closet-apps": "2026-08-03",
  "/blog/body-type-calculator": "2026-07-20",
  "/blog/build-a-wardrobe-around-your-lifestyle": "2026-10-04",
  "/blog/build-outfits-around-statement-piece": "2026-10-19",
  "/blog/capsule-wardrobe-ai-styling-tools": "2026-07-30",
  "/blog/clothes-that-match-your-skin-tone": "2026-09-07",
  "/blog/clothing-styles-for-body-types": "2026-08-15",
  "/blog/complete-guide-smart-digital-wardrobe": "2026-08-03",
  "/blog/digital-wardrobe-vs-traditional-closet": "2026-08-05",
  "/blog/fall-date-night-outfits": "2026-11-04",
  "/blog/fall-outfit-ideas-for-men": "2026-10-27",
  "/blog/fall-outfit-ideas-for-women": "2026-10-22",
  "/blog/fashion-aesthetics-explained": "2026-09-22",
  "/blog/how-ai-helps-find-clothes-that-suit-you": "2026-08-05",
  "/blog/how-ai-outfit-generators-work": "2026-08-21",
  "/blog/how-ai-personalizes-online-fashion-shopping": "2026-08-15",
  "/blog/how-to-choose-accessories-for-an-outfit": "2026-12-01",
  "/blog/how-to-choose-clothes-fit-fabric-silhouette": "2026-10-05",
  "/blog/how-to-choose-clothes-personal-style": "2026-07-19",
  "/blog/how-to-dress-better-without-trends": "2026-09-02",
  "/blog/how-to-layer-clothes-for-fall": "2026-10-30",
  "/blog/how-to-match-clothes-like-a-stylist": "2026-12-03",
  "/blog/how-to-read-a-clothing-size-chart": "2026-09-17",
  "/blog/how-to-shop-for-clothes-online": "2026-10-19",
  "/blog/how-to-stop-buying-clothes-you-never-wear": "2026-08-03",
  "/blog/how-to-style-a-denim-jacket": "2026-11-11",
  "/blog/how-to-style-a-white-shirt": "2026-11-23",
  "/blog/how-to-style-wide-leg-pants": "2026-11-26",
  "/blog/recreate-outfit-from-photo": "2026-11-19",
  "/blog/style-new-clothes-before-you-buy-online": "2026-09-15",
  "/blog/summer-to-fall-transition-outfits": "2026-11-13",
  "/blog/virtual-try-on-vs-online-shopping": "2026-08-05",
  "/blog/what-colors-go-together-outfit": "2026-09-29",
  "/blog/what-is-a-virtual-wardrobe": "2026-08-13",
  "/blog/what-is-ai-fashion-stylist": "2026-08-15",
  "/blog/what-is-personal-style": "2026-09-17",
  "/blog/what-to-wear-every-occasion-ai-guide": "2026-08-31",
  "/blog/what-to-wear-in-autumn": "2026-10-29",
  "/blog/what-to-wear-to-a-wedding": "2026-11-25",
  "/brands-privacy-policy": "2026-11-06",
  "/casual-coffee-date-outfit": "2026-03-08",
  "/concert-outfit-ideas": "2026-06-21",
  "/date-night-outfit-ideas": "2026-06-03",
  "/free-ai-stylist-app": "2026-09-09",
  "/office-outfit-ideas": "2026-06-21",
  "/outfit-ideas": "2026-06-21",
  "/privacy": "2026-11-06",
  "/terms": "2026-11-06",
  "/travel-outfit-generator": "2026-11-11",
  "/try-on-from-anywhere": "2026-09-03",
  "/virtual-fitting-room": "2026-09-17",
  "/what-to-wear": "2026-06-17",
  "/winter-outfit-ideas": "2026-06-21",
};

export function lastModifiedFor(path: string): Date | undefined {
  const d = SITEMAP_LASTMOD[path === "" ? "/" : path];
  return d ? new Date(`${d}T00:00:00Z`) : undefined;
}
