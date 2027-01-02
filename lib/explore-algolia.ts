/**
 * Server-side, read-only access to the Algolia `inspirations` index for /explore.
 *
 * Only imported by server code (app/api/explore/looks/route.ts and app/explore/page.tsx). Nothing here is NEXT_PUBLIC_*, so the key never
 * reaches a client bundle, and it is never logged or echoed in a response.
 *
 * Environment (all required):
 *   ALGOLIA_APP_ID                      the Algolia application id
 *   ALGOLIA_INSPIRATIONS_INDEX          the index to read (production: "inspirations")
 *   ALGOLIA_INSPIRATIONS_SEARCH_API_KEY a search-only key restricted to that one index
 *
 * The key is checked before first use and refused unless it is provably scoped. An admin key, or
 * the unrestricted search key the mobile app ships, will not pass. There is no fallback to either.
 */
import { unstable_cache } from "next/cache";
import { countAlgoliaRequest } from "./explore-budget";
import {
  buildRequests,
  cleanQuery,
  hitToLook,
  mergePages,
  type AlgoliaHit,
  type AlgoliaPage,
  type AlgoliaRequest,
  type AudienceFilter,
  type ExploreLook,
  type ExploreQuery,
} from "./explore-search";

export const EXPLORE_CACHE_TTL_SECONDS = 300;

export class ExploreConfigError extends Error {
  readonly missing: string[];
  constructor(message: string, missing: string[] = []) {
    super(message);
    this.name = "ExploreConfigError";
    this.missing = missing;
  }
}

export class ExploreUpstreamError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ExploreUpstreamError";
    this.status = status;
  }
}

type Config = { appId: string; apiKey: string; index: string };

const ENV = {
  appId: "ALGOLIA_APP_ID",
  index: "ALGOLIA_INSPIRATIONS_INDEX",
  apiKey: "ALGOLIA_INSPIRATIONS_SEARCH_API_KEY",
} as const;

function readConfig(): Config {
  const appId = process.env[ENV.appId]?.trim() ?? "";
  const index = process.env[ENV.index]?.trim() ?? "";
  const apiKey = process.env[ENV.apiKey]?.trim() ?? "";
  const missing = Object.values(ENV).filter((name) => !process.env[name]?.trim());
  if (missing.length) throw new ExploreConfigError(`Missing environment variable(s): ${missing.join(", ")}`, missing);
  // the app id and index go into a URL: letters, digits, dashes, underscores only
  if (!/^[A-Za-z0-9]+$/.test(appId)) throw new ExploreConfigError(`${ENV.appId} is not a valid Algolia application id`);
  if (!/^[A-Za-z0-9_.-]+$/.test(index)) throw new ExploreConfigError(`${ENV.index} is not a valid index name`);
  return { appId, apiKey, index };
}

const TIMEOUT_MS = 4000;
const hostsFor = (appId: string) => [
  `${appId}-dsn.algolia.net`,
  `${appId}-1.algolianet.com`,
  `${appId}-2.algolianet.com`,
  `${appId}-3.algolianet.com`,
];

async function algoliaFetch(cfg: Config, path: string, init: { method: "GET" | "POST"; body?: unknown }): Promise<Response> {
  let lastError: unknown;
  for (const host of hostsFor(cfg.appId)) {
    try {
      const res = await fetch(`https://${host}${path}`, {
        method: init.method,
        headers: {
          "X-Algolia-Application-Id": cfg.appId,
          "X-Algolia-API-Key": cfg.apiKey,
          ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
        body: init.body ? JSON.stringify(init.body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      // a server-side hiccup is worth one retry on another host; anything else is an answer
      if (res.status >= 500) {
        lastError = new ExploreUpstreamError(`Algolia responded ${res.status}`, res.status);
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof ExploreUpstreamError ? lastError : new ExploreUpstreamError("Algolia is unreachable");
}

/* ── key scope guard ─────────────────────────────────────────── */

const WRITE_FREE_ACL = new Set(["search"]);
const scopeChecks = new Map<string, Promise<void>>();

/** Secured API keys (generated from a parent key) carry their restrictions inside the key itself. */
function securedKeyRestrictions(apiKey: string): URLSearchParams | null {
  try {
    const decoded = Buffer.from(apiKey, "base64").toString("utf8");
    return /^[0-9a-f]{64}/.test(decoded) ? new URLSearchParams(decoded.slice(64)) : null;
  } catch {
    return null;
  }
}

const parseIndexList = (raw: string) =>
  raw
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((s) => s.trim().replace(/^"|"$/g, ""))
    .filter(Boolean);

async function verifyKeyScope(cfg: Config): Promise<void> {
  const fail = (why: string) => new ExploreConfigError(`${ENV.apiKey} is not scoped to the "${cfg.index}" index (${why})`);

  const secured = securedKeyRestrictions(cfg.apiKey);
  if (secured) {
    const indexes = parseIndexList(secured.get("restrictIndices") ?? "");
    if (indexes.length !== 1 || indexes[0] !== cfg.index) throw fail("secured key must restrict to exactly this index");
    const until = Number(secured.get("validUntil"));
    if (Number.isFinite(until) && until > 0 && until * 1000 < Date.now()) throw fail("secured key has expired");
    return;
  }

  // a plain key describes itself: its permissions and the indexes it may touch
  const res = await algoliaFetch(cfg, `/1/keys/${encodeURIComponent(cfg.apiKey)}`, { method: "GET" });
  if (!res.ok) throw fail("could not verify the key's permissions");
  const info = (await res.json()) as { acl?: string[]; indexes?: string[] };
  const acl = info.acl ?? [];
  if (!acl.length || acl.some((a) => !WRITE_FREE_ACL.has(a))) throw fail("key allows more than search");
  const indexes = info.indexes ?? [];
  if (indexes.length !== 1 || indexes[0] !== cfg.index) throw fail("key must be restricted to exactly this index");
}

/** Verified once per key + index for the life of the server process; a failed check is retried. */
function assertScopedKey(cfg: Config): Promise<void> {
  const id = `${cfg.appId}:${cfg.index}:${cfg.apiKey}`;
  let check = scopeChecks.get(id);
  if (!check) {
    check = verifyKeyScope(cfg).catch((err) => {
      scopeChecks.delete(id);
      throw err;
    });
    scopeChecks.set(id, check);
  }
  return check;
}

/* ── search ──────────────────────────────────────────────────── */

const ATTRIBUTES_TO_RETRIEVE = [
  "objectID",
  "imageUrl",
  "imageWidth",
  "imageHeight",
  "title",
  "outfitPairTitle",
  "imageAlt",
  "outfitFormula",
  "stylingSummary",
  "outfitAudience",
  "gender",
  "season",
  "tags",
];

function buildAlgoliaQueryParams(req: AlgoliaRequest) {
  return {
    query: req.query,
    filters: req.filters,
    page: req.page,
    hitsPerPage: req.hitsPerPage,
    attributesToRetrieve: ATTRIBUTES_TO_RETRIEVE,
    attributesToHighlight: [],
    typoTolerance: "min",
    removeWordsIfNoResults: "none",
    analytics: false,
  };
}

function normalizePage(json: Partial<AlgoliaPage> | undefined, fallbackHitsPerPage: number): AlgoliaPage {
  return {
    hits: Array.isArray(json?.hits) ? json.hits : [],
    nbHits: Number(json?.nbHits) || 0,
    nbPages: Number(json?.nbPages) || 0,
    page: Number(json?.page) || 0,
    hitsPerPage: Number(json?.hitsPerPage) || fallbackHitsPerPage,
  };
}

async function runRequests(cfg: Config, requests: AlgoliaRequest[]): Promise<AlgoliaPage[]> {
  if (requests.length === 0) return [];
  await countAlgoliaRequest(); // one billed request, however many queries it bundles
  if (requests.length === 1) {
    const req = requests[0];
    const res = await algoliaFetch(cfg, `/1/indexes/${encodeURIComponent(cfg.index)}/query`, {
      method: "POST",
      body: buildAlgoliaQueryParams(req),
    });
    if (!res.ok) throw new ExploreUpstreamError(`Algolia responded ${res.status}`, res.status);
    const json = (await res.json()) as Partial<AlgoliaPage>;
    return [normalizePage(json, req.hitsPerPage)];
  }

  // Bundle multi-audience queries (e.g. default womenswear+unisex + menswear) into one Algolia
  // multipleQueries call so one page render/API call sends a single HTTP request.
  const res = await algoliaFetch(cfg, `/1/indexes/*/queries`, {
    method: "POST",
    body: {
      requests: requests.map((req) => ({
        indexName: cfg.index,
        ...buildAlgoliaQueryParams(req),
      })),
    },
  });
  if (!res.ok) throw new ExploreUpstreamError(`Algolia responded ${res.status}`, res.status);
  const json = (await res.json()) as { results?: Partial<AlgoliaPage>[] };
  const results = Array.isArray(json.results) ? json.results : [];
  return requests.map((req, i) => normalizePage(results[i], req.hitsPerPage));
}

const LOOK_ATTRIBUTES = [
  "objectID", "imageUrl", "imageWidth", "imageHeight", "title", "outfitPairTitle", "imageAlt",
  "outfitFormula", "stylingSummary", "outfitAudience", "gender", "season", "tags", "active", "eligible",
];

async function fetchLookByIdUncached(cfg: Config, id: string): Promise<ExploreLook | null> {
  await countAlgoliaRequest();
  const res = await algoliaFetch(
    cfg,
    `/1/indexes/${encodeURIComponent(cfg.index)}/${encodeURIComponent(id)}?attributesToRetrieve=${LOOK_ATTRIBUTES.join(",")}`,
    { method: "GET" }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new ExploreUpstreamError(`Algolia responded ${res.status}`, res.status);
  const hit = (await res.json()) as AlgoliaHit & { active?: unknown; eligible?: unknown };
  // the same two filters every search applies
  if (hit.active !== true || hit.eligible !== true) return null;
  return hitToLook(hit);
}

const cachedGetLookById = unstable_cache(
  async (appId: string, index: string, id: string): Promise<ExploreLook | null> => {
    const cfg = readConfig();
    if (cfg.appId !== appId || cfg.index !== index) {
      throw new ExploreConfigError("Algolia configuration mismatch");
    }
    return fetchLookByIdUncached(cfg, id);
  },
  ["explore-look-v1"],
  { revalidate: EXPLORE_CACHE_TTL_SECONDS, tags: ["explore-looks"] }
);

/** One look by its record id, for /explore?look=. Hidden or unknown records come back as null. */
export async function getLookById(id: string): Promise<ExploreLook | null> {
  const trimmed = id.trim();
  if (!trimmed || trimmed.length > 200) return null;
  const cfg = readConfig();
  await assertScopedKey(cfg);
  try {
    return await cachedGetLookById(cfg.appId, cfg.index, trimmed);
  } catch (err) {
    if (err instanceof Error && err.message.includes("incrementalCache")) {
      return fetchLookByIdUncached(cfg, trimmed);
    }
    throw err;
  }
}

export type LookPageResult = { looks: ExploreLook[]; total: number; page: number; hasMore: boolean };

export function normalizeExploreQuery(query: ExploreQuery): ExploreQuery {
  return {
    q: cleanQuery(query.q),
    occasion: query.occasion,
    audience: query.audience,
    page: query.page,
  };
}

export function getSearchCacheKeyParts(appId: string, index: string, query: ExploreQuery): string[] {
  const normalized = normalizeExploreQuery(query);
  return [appId, index, normalized.q, normalized.occasion, normalized.audience, String(normalized.page)];
}

async function fetchSearchLooksUncached(cfg: Config, query: ExploreQuery): Promise<LookPageResult> {
  const pages = await runRequests(cfg, buildRequests(query));
  const { looks, total, hasMore } = mergePages(pages);
  return { looks, total, page: query.page, hasMore };
}

const cachedSearchLooks = unstable_cache(
  async (appId: string, index: string, q: string, occasion: string, audience: AudienceFilter, page: number): Promise<LookPageResult> => {
    const cfg = readConfig();
    if (cfg.appId !== appId || cfg.index !== index) {
      throw new ExploreConfigError("Algolia configuration mismatch");
    }
    return fetchSearchLooksUncached(cfg, { q, occasion, audience, page });
  },
  ["explore-search-v1"],
  { revalidate: EXPLORE_CACHE_TTL_SECONDS, tags: ["explore-looks"] }
);

const inFlightSearches = new Map<string, Promise<LookPageResult>>();

/** One page of live looks for the given filters, cached across requests for 5 minutes. */
export async function searchLooks(query: ExploreQuery): Promise<LookPageResult> {
  const cfg = readConfig();
  await assertScopedKey(cfg);
  const normalized = normalizeExploreQuery(query);
  const key = getSearchCacheKeyParts(cfg.appId, cfg.index, normalized).join("\0");
  const existing = inFlightSearches.get(key);
  if (existing) return existing;

  const run = (async () => {
    try {
      return await cachedSearchLooks(
        cfg.appId,
        cfg.index,
        normalized.q,
        normalized.occasion,
        normalized.audience,
        normalized.page
      );
    } catch (err) {
      if (err instanceof Error && err.message.includes("incrementalCache")) {
        return fetchSearchLooksUncached(cfg, normalized);
      }
      throw err;
    } finally {
      inFlightSearches.delete(key);
    }
  })();

  inFlightSearches.set(key, run);
  return run;
}
