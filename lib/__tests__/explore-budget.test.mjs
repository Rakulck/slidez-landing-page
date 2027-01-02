import assert from "node:assert/strict";
import { DEFAULT_MONTHLY_LIMIT, ExploreBudgetError, countAlgoliaRequest } from "../explore-budget.ts";

console.log("Starting /explore Algolia budget tests...\n");

// $50 at $0.50 per 1,000, on top of the 10,000 included
assert.equal(DEFAULT_MONTHLY_LIMIT, 10_000 + (50 / 0.5) * 1000);

const originalFetch = globalThis.fetch;
const originalError = console.error;
const calls = [];
let count = 0;
const redis = async (url, init) => {
  calls.push({ url: String(url), body: JSON.parse(init.body) });
  return new Response(JSON.stringify([{ result: ++count }, { result: 1 }]), { status: 200 });
};

try {
  delete process.env.ALGOLIA_MONTHLY_REQUEST_LIMIT;
  for (const name of ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"]) {
    delete process.env[name];
  }

  // no store: nothing is called and nothing is blocked
  globalThis.fetch = redis;
  await countAlgoliaRequest();
  assert.equal(calls.length, 0);

  process.env.KV_REST_API_URL = "https://redis.example/";
  process.env.KV_REST_API_TOKEN = "test-token";

  // counts under the calendar month
  await countAlgoliaRequest(new Date("2027-01-31T23:59:59Z"));
  assert.equal(calls[0].url, "https://redis.example/pipeline");
  assert.deepEqual(calls[0].body[0], ["INCR", "explore:algolia-requests:2027-01"]);

  // the last allowed request goes through, the next one does not
  count = DEFAULT_MONTHLY_LIMIT - 1;
  await countAlgoliaRequest();
  await assert.rejects(() => countAlgoliaRequest(), ExploreBudgetError);

  // the limit can be overridden
  process.env.ALGOLIA_MONTHLY_REQUEST_LIMIT = "2";
  count = 1;
  await countAlgoliaRequest();
  await assert.rejects(() => countAlgoliaRequest(), ExploreBudgetError);

  // a store that fails lets the request through
  console.error = () => {};
  globalThis.fetch = async () => new Response("down", { status: 500 });
  await countAlgoliaRequest();
  globalThis.fetch = async () => {
    throw new Error("unreachable");
  };
  await countAlgoliaRequest();
} finally {
  globalThis.fetch = originalFetch;
  console.error = originalError;
}

console.log("All /explore Algolia budget tests passed.");
