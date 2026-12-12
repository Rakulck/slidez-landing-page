/**
 * Build-time feature flags. Values come from the `env` block in next.config.ts,
 * so they are identical on the server and in the client bundle.
 *
 * EXPLORE_ENABLED: the /explore gallery still runs on sample fixtures
 * (lib/explore-looks.ts). It is on for local dev and preview deployments and
 * off on the live site, where /explore and /explore/* return 404, are left out
 * of the sitemap, and every link falls back to /outfit-ideas.
 */
export const EXPLORE_ENABLED = process.env.NEXT_PUBLIC_EXPLORE_ENABLED === "true";

/** Where "browse outfits" links should go. */
export const BROWSE_HREF = EXPLORE_ENABLED ? "/explore" : "/outfit-ideas";
/** Nav label for BROWSE_HREF. */
export const BROWSE_LABEL = EXPLORE_ENABLED ? "Explore" : "Outfit Ideas";
