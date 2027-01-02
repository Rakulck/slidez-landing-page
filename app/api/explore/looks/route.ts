import { NextRequest, NextResponse } from "next/server";
import { EXPLORE_FEED_ENABLED } from "@/lib/features";
import { ExploreConfigError, searchLooks } from "@/lib/explore-algolia";
import { ExploreBudgetError } from "@/lib/explore-budget";
import { MAX_PAGE, OCCASION_FACETS, cleanQuery, type AudienceFilter } from "@/lib/explore-search";

/**
 * GET /api/explore/looks?q=&o=&a=&page=
 *
 * Live outfit inspiration for /explore, read from the Algolia `inspirations` index with a scoped,
 * search-only key that stays on the server (see lib/explore-algolia.ts). Gated exactly like the
 * page: it 404s wherever the /explore feed is off.
 */

const FOR_YOU = "For You";
const AUDIENCES = new Set<string>(["all", "women", "men"]);

const json = (body: unknown, status: number, cache: string) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": cache } });

const NO_STORE = "no-store";
// same answer for every visitor: let the CDN absorb repeat queries
const SHARED = "public, max-age=60, s-maxage=300, stale-while-revalidate=600";

export async function GET(request: NextRequest) {
  if (!EXPLORE_FEED_ENABLED) return json({ error: "not_found" }, 404, NO_STORE);

  const params = request.nextUrl.searchParams;
  const occasion = params.get("o") ?? FOR_YOU;
  const audience = params.get("a") ?? "all";
  const pageParam = params.get("page") ?? "0";
  const page = /^\d{1,3}$/.test(pageParam) ? Number(pageParam) : NaN;

  if (
    (occasion !== FOR_YOU && !Object.hasOwn(OCCASION_FACETS, occasion)) ||
    !AUDIENCES.has(audience) ||
    !Number.isInteger(page) ||
    page > MAX_PAGE
  ) {
    return json({ error: "bad_request" }, 400, NO_STORE);
  }

  try {
    const result = await searchLooks({
      q: cleanQuery(params.get("q")),
      occasion,
      audience: audience as AudienceFilter,
      page,
    });
    return json(result, 200, SHARED);
  } catch (err) {
    // names of missing variables are safe to log; keys and request headers never are
    if (err instanceof ExploreConfigError) {
      console.error(`[explore] not configured: ${err.message}`);
      return json({ error: "not_configured" }, 503, NO_STORE);
    }
    if (err instanceof ExploreBudgetError) {
      console.error(`[explore] ${err.message}`);
      return json({ error: "over_budget" }, 503, NO_STORE);
    }
    console.error(`[explore] Algolia request failed: ${err instanceof Error ? err.message : "unknown error"}`);
    return json({ error: "upstream" }, 502, NO_STORE);
  }
}
