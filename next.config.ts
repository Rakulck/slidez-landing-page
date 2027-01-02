import type { NextConfig } from "next";

// The preview project (slidez-landing-preview.vercel.app) also builds with
// VERCEL_ENV=production, so the Vercel environment alone cannot tell the live
// site from a preview. Compare the project's production domain as well.
// SITE_ENV=live|preview overrides the detection if it ever needs pinning.
const LIVE_DOMAIN = /^(www\.)?slidez\.social$/;
const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const isLiveSite =
  process.env.SITE_ENV === "live" ||
  (process.env.SITE_ENV !== "preview" &&
    process.env.VERCEL_ENV === "production" &&
    (!productionDomain || LIVE_DOMAIN.test(productionDomain)));

const nextConfig: NextConfig = {
  env: {
    // The live Algolia feed (/explore, /api/explore/*) is on everywhere.
    NEXT_PUBLIC_EXPLORE_FEED_ENABLED: "true",
    // Sample fixtures, unapproved curated looks and /outfit-inspiration stay off the live site.
    NEXT_PUBLIC_EXPLORE_ENABLED: isLiveSite ? "false" : "true",
  },
  turbopack: {
    root: __dirname,
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "slidez-landing-page.vercel.app",
          },
        ],
        destination: "https://www.slidez.social/:path*",
        permanent: true,
      },
      { source: "/blogs", destination: "/blog", permanent: true },
      { source: "/blogs/:path*", destination: "/blog/:path*", permanent: true },
      { source: "/features", destination: "/", permanent: true },
      { source: "/features/social-media-for-brands", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Link",
            value:
              '</.well-known/ai-catalog.json>; rel="ai-catalog", </.well-known/api-catalog>; rel="api-catalog", </.well-known/agent-card.json>; rel="service-desc", </llms.txt>; rel="describedby"',
          },
          ...(!isLiveSite
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      // the styling animation is framed by our own pages; the last match wins over DENY above
      {
        source: "/stylist-loader/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },

  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
