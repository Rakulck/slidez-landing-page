/**
 * Build-time feature flags. Values come from the `env` block in next.config.ts,
 * so they are identical on the server and in the client bundle.
 *
 * EXPLORE_FEED_ENABLED: the live Algolia-backed /explore feed and /api/explore/*.
 * On everywhere, the live site included.
 *
 * EXPLORE_ENABLED: everything else that is still preview-only: the sample-fixture
 * look screen (/explore/[id]), curated looks that are not yet approved, and the
 * /outfit-inspiration pages. On for local dev and preview deployments, off on
 * the live site.
 */
export const EXPLORE_FEED_ENABLED = process.env.NEXT_PUBLIC_EXPLORE_FEED_ENABLED === "true";
export const EXPLORE_ENABLED = process.env.NEXT_PUBLIC_EXPLORE_ENABLED === "true";

/** Where "browse outfits" links should go. */
export const BROWSE_HREF = EXPLORE_FEED_ENABLED ? "/explore" : "/outfit-ideas";
/** Nav label for BROWSE_HREF. */
export const BROWSE_LABEL = EXPLORE_FEED_ENABLED ? "Explore" : "Outfit Ideas";
