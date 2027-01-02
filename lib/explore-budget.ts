/**
 * A monthly cap on the Algolia requests /explore makes.
 *
 * Algolia's budget setting only alerts, it does not stop billing, so the site counts its own requests
 * and stops calling Algolia at the limit. The count lives in Upstash Redis, which every server
 * instance shares.
 *
 * $50 on the Grow plan = 10,000 included requests + $50 at $0.50 per 1,000 = 110,000 a month.
 *
 * Environment:
 *   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN   (or KV_REST_API_URL / KV_REST_API_TOKEN,
 *                                                       the names Vercel's integration sets)
 *   ALGOLIA_MONTHLY_REQUEST_LIMIT                       optional, overrides the 110,000 default
 *
 * Without the store there is no cap. If the store cannot be reached the request goes through, so an
 * outage there does not take /explore down with it.
 */
export const DEFAULT_MONTHLY_LIMIT = 110_000;

const KEY_TTL_SECONDS = 40 * 24 * 60 * 60; // outlives the month it counts
const TIMEOUT_MS = 1000;

export class ExploreBudgetError extends Error {
  constructor(limit: number) {
    super(`Monthly Algolia request limit of ${limit} reached`);
    this.name = "ExploreBudgetError";
  }
}

function monthlyLimit(): number {
  const raw = process.env.ALGOLIA_MONTHLY_REQUEST_LIMIT?.trim() ?? "";
  return /^\d+$/.test(raw) ? Number(raw) : DEFAULT_MONTHLY_LIMIT;
}

function store(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)?.trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)?.trim();
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

let warnedNoStore = false;

/** Call once before each Algolia request. Throws ExploreBudgetError once this month's limit is used up. */
export async function countAlgoliaRequest(now: Date = new Date()): Promise<void> {
  const redis = store();
  if (!redis) {
    if (!warnedNoStore && process.env.NODE_ENV === "production") {
      warnedNoStore = true;
      console.warn("[explore] no Redis store configured: the monthly Algolia limit is NOT enforced");
    }
    return;
  }

  const key = `explore:algolia-requests:${now.toISOString().slice(0, 7)}`; // calendar month, UTC
  let used: number;
  try {
    const res = await fetch(`${redis.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${redis.token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, KEY_TTL_SECONDS],
      ]),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Redis responded ${res.status}`);
    const [incr] = (await res.json()) as { result?: unknown }[];
    used = Number(incr?.result);
    if (!Number.isFinite(used)) throw new Error("Redis sent no count");
  } catch (err) {
    console.error(`[explore] Algolia request not counted: ${err instanceof Error ? err.message : "unknown error"}`);
    return;
  }

  const limit = monthlyLimit();
  if (used > limit) throw new ExploreBudgetError(limit);
}
