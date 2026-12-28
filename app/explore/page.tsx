import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EXPLORE_FEED_ENABLED } from "@/lib/features";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import ExploreClient from "@/components/explore/ExploreClient";
import { CANONICAL_BASE } from "@/lib/outfit-pages";
import { getLookById, searchLooks } from "@/lib/explore-algolia";
import {
  applySeededShuffle,
  exploreDailySeed,
  exploreFeedRotationSeed,
  exploreHref,
  parseExploreParams,
} from "@/lib/explore-search";
import type { ExploreSeed, Look } from "@/lib/explore-looks";

const TITLE = "Outfit Inspiration for Work, Weekends & Date Night | Slidez";
const DESCRIPTION =
  "Browse outfit inspiration for work, weekends, date night and travel, then style any look on you with Slidez.";
const CANONICAL = `${CANONICAL_BASE}/explore`;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/**
 * One crawlable URL per batch of the plain feed (/explore, /explore?page=1, ...). Searches, filters
 * and an opened look are views of the same feed: they point back at /explore and stay out of the
 * index, so arbitrary combinations are not crawled as pages of their own.
 */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = parseExploreParams(await searchParams);
  const isView = !!p.q || p.occasion !== "For You" || p.audience !== "all" || !!p.look;
  const canonical = isView ? CANONICAL : `${CANONICAL_BASE}${exploreHref({ page: p.page })}`;
  return {
    title: TITLE,
    description: DESCRIPTION,
    robots: isView ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true } },
    alternates: { canonical },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: canonical,
      type: "website",
      siteName: "Slidez",
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      site: "@slidez_social",
    },
  };
}

export default async function ExplorePage({ searchParams }: Props) {
  if (!EXPLORE_FEED_ENABLED) notFound();

  const p = parseExploreParams(await searchParams);

  // The first batch goes into the HTML unless a specific look is being opened directly (/explore?look=...).
  // For direct look URLs, only that look is fetched on the server; the client loads the background feed
  // via /api/explore/looks (which is cached), avoiding unnecessary full-feed Algolia queries for crawlers.
  let seed: ExploreSeed | null = null;
  let initialLook: Look | null = null;
  if (p.look) {
    try {
      initialLook = await getLookById(p.look);
    } catch (err) {
      console.error(`[explore] initial look not rendered on the server: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  } else {
    let batch: Awaited<ReturnType<typeof searchLooks>> | null = null;
    try {
      batch = await searchLooks({ q: p.q, occasion: p.occasion, audience: p.audience, page: p.page });
    } catch (err) {
      console.error(`[explore] first batch not rendered on the server: ${err instanceof Error ? err.message : "unknown error"}`);
    }
    if (batch) {
      // a batch past the end of the feed is not a page
      if (p.page > 0 && batch.looks.length === 0) notFound();
      const looks = p.q
        ? batch.looks
        : applySeededShuffle(
            batch.looks,
            exploreFeedRotationSeed({
              daySeed: exploreDailySeed(),
              refreshNonce: 0,
              occasion: p.occasion,
              audience: p.audience,
              page: p.page,
            })
          );
      seed = {
        filters: { q: p.q, occasion: p.occasion, audience: p.audience },
        page: p.page,
        looks,
        total: batch.total,
        hasMore: batch.hasMore,
      };
    }
  }

  return (
    <>
      <Navbar />
      <div data-nav-theme="light-bg">
        {/* No Suspense boundary: this page is rendered per request, and a boundary would stream the
            first batch in after the shell, leaving it in a hidden block of the initial HTML */}
        <ExploreClient seed={seed} initialLook={initialLook} />
      </div>
      <Footer />
    </>
  );
}
