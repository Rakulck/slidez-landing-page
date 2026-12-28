import assert from "node:assert/strict";
import {
  ExploreUpstreamError,
  EXPLORE_CACHE_TTL_SECONDS,
  getLookById,
  getSearchCacheKeyParts,
  searchLooks,
} from "../explore-algolia.ts";

console.log("Starting /explore Algolia caching & batching tests...\n");

/* ── cache key parts ───────────────────────────────────────── */
{
  const base = getSearchCacheKeyParts("APP1", "inspirations", {
    q: "linen shirt",
    occasion: "For You",
    audience: "all",
    page: 0,
  });
  assert.deepEqual(base, ["APP1", "inspirations", "linen shirt", "For You", "all", "0"]);

  assert.notDeepEqual(
    getSearchCacheKeyParts("APP2", "inspirations", { q: "linen shirt", occasion: "For You", audience: "all", page: 0 }),
    base,
    "different appId must produce a different cache key"
  );
  assert.notDeepEqual(
    getSearchCacheKeyParts("APP1", "inspirations_staging", { q: "linen shirt", occasion: "For You", audience: "all", page: 0 }),
    base,
    "different index must produce a different cache key"
  );
  assert.notDeepEqual(
    getSearchCacheKeyParts("APP1", "inspirations", { q: "linen shirt", occasion: "Work", audience: "all", page: 0 }),
    base,
    "different occasion must produce a different cache key"
  );
  assert.notDeepEqual(
    getSearchCacheKeyParts("APP1", "inspirations", { q: "linen shirt", occasion: "For You", audience: "women", page: 0 }),
    base,
    "different audience must produce a different cache key"
  );
  assert.notDeepEqual(
    getSearchCacheKeyParts("APP1", "inspirations", { q: "linen shirt", occasion: "For You", audience: "all", page: 1 }),
    base,
    "different page must produce a different cache key"
  );
  assert.deepEqual(
    getSearchCacheKeyParts("APP1", "inspirations", { q: "  linen   shirt ", occasion: "For You", audience: "all", page: 0 }),
    base,
    "whitespace-normalized queries share the same cache key"
  );
  assert.equal(EXPLORE_CACHE_TTL_SECONDS, 300);
}

/* ── mocked Algolia HTTP batching & error handling ─────────── */
{
  // Create a secured-format key restricted to exactly "inspirations" so verifyKeyScope needs no /1/keys lookup
  const restrictions = "restrictIndices=%5B%22inspirations%22%5D";
  const securedKey = Buffer.from(`${"a".repeat(64)}${restrictions}`, "utf8").toString("base64");

  process.env.ALGOLIA_APP_ID = "TESTAPP";
  process.env.ALGOLIA_INSPIRATIONS_INDEX = "inspirations";
  process.env.ALGOLIA_INSPIRATIONS_SEARCH_API_KEY = securedKey;

  const originalFetch = globalThis.fetch;
  const calls = [];

  try {
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), method: init?.method, body: init?.body ? JSON.parse(init.body) : null });

      if (String(url).includes("/1/indexes/*/queries")) {
        return new Response(
          JSON.stringify({
            results: [
              {
                hits: [{ objectID: "w1", imageUrl: "https://example.com/w1.jpg", outfitAudience: "womenswear" }],
                nbHits: 100,
                nbPages: 7,
                page: 0,
                hitsPerPage: 15,
              },
              {
                hits: [{ objectID: "m1", imageUrl: "https://example.com/m1.jpg", outfitAudience: "menswear" }],
                nbHits: 80,
                nbPages: 6,
                page: 0,
                hitsPerPage: 15,
              },
            ],
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      if (String(url).includes("/1/indexes/inspirations/query")) {
        return new Response(
          JSON.stringify({
            hits: [{ objectID: "w2", imageUrl: "https://example.com/w2.jpg", outfitAudience: "womenswear" }],
            nbHits: 10,
            nbPages: 1,
            page: 0,
            hitsPerPage: 30,
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      if (String(url).endsWith("/1/indexes/inspirations/look-1?attributesToRetrieve=" + [
        "objectID", "imageUrl", "imageWidth", "imageHeight", "title", "outfitPairTitle", "imageAlt",
        "outfitFormula", "stylingSummary", "outfitAudience", "gender", "season", "tags", "active", "eligible",
      ].join(","))) {
        return new Response(
          JSON.stringify({
            objectID: "look-1",
            imageUrl: "https://example.com/look-1.jpg",
            outfitAudience: "womenswear",
            active: true,
            eligible: true,
          }),
          { status: 200, headers: { "content-type": "application/json" } }
        );
      }

      return new Response("not found", { status: 404 });
    };

    // 1. Default feed bundles womenswear + menswear into 1 multipleQueries HTTP request
    const defaultRes = await searchLooks({ q: "", occasion: "For You", audience: "all", page: 0 });
    assert.equal(calls.length, 1, "default feed should make 1 bundled HTTP request");
    assert.ok(calls[0].url.endsWith("/1/indexes/*/queries"), "default feed should use multipleQueries endpoint");
    assert.equal(calls[0].body.requests.length, 2, "bundled request should contain 2 sub-queries");
    assert.deepEqual(defaultRes.looks.map((l) => l.id), ["w1", "m1"], "interleaved order is preserved");
    assert.equal(defaultRes.total, 180);
    assert.equal(defaultRes.hasMore, true);

    // 2. Single-audience query uses single /query endpoint (1 HTTP request)
    calls.length = 0;
    const womenRes = await searchLooks({ q: "", occasion: "For You", audience: "women", page: 0 });
    assert.equal(calls.length, 1);
    assert.ok(calls[0].url.endsWith("/1/indexes/inspirations/query"));
    assert.deepEqual(womenRes.looks.map((l) => l.id), ["w2"]);

    // 3. getLookById fetches only the single look object
    calls.length = 0;
    const look = await getLookById("look-1");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].method, "GET");
    assert.equal(look?.id, "look-1");

    // 4. Upstream 4xx error throws ExploreUpstreamError
    globalThis.fetch = async () => new Response("bad request", { status: 400 });
    await assert.rejects(
      () => searchLooks({ q: "test", occasion: "For You", audience: "all", page: 0 }),
      ExploreUpstreamError
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
}

console.log("All /explore Algolia caching & batching tests passed.");
