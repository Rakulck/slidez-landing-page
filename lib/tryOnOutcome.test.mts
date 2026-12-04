import { test } from "node:test";
import assert from "node:assert/strict";
import { createOutcomeGuard, isUsableImageUrl, parseTryOnResponse, recordTryOnOutcome } from "./tryOnOutcome.ts";

/** Counters standing in for the real writers wired up in StylistTool. */
function harness() {
  const calls = { completed: 0, empty: 0, failed: 0, failMessages: [] as string[] };
  const sinks = {
    completed: () => { calls.completed++; },
    empty: () => { calls.empty++; },
    failed: (m: string) => { calls.failed++; calls.failMessages.push(m); },
  };
  return { calls, sinks, guard: createOutcomeGuard() };
}

test("valid finalImageUrl records exactly one completion", () => {
  const { calls, sinks, guard } = harness();
  const out = recordTryOnOutcome(guard, 1, { response: { finalImageUrl: "https://cdn.example.com/look.png", itemResults: [] } }, sinks);
  assert.equal(out, "completed");
  assert.deepEqual([calls.completed, calls.empty, calls.failed], [1, 0, 0]);
});

test("data:image and site-relative URLs are usable", () => {
  assert.equal(isUsableImageUrl("data:image/png;base64,AAAA"), true);
  assert.equal(isUsableImageUrl("/models/x.png"), true);
});

test("empty / missing / invalid output records no completion", () => {
  const bad: unknown[] = [
    undefined, null, "string", 42, [], {},
    { finalImageUrl: "" }, { finalImageUrl: "   " }, { finalImageUrl: null },
    { finalImageUrl: 123 }, { finalImageUrl: "not a url" }, { finalImageUrl: "javascript:alert(1)" },
    { finalImageUrl: "//evil.example/x.png" },
    { itemResults: [] },
    // itemResults cards alone are not rendered as images, so they are not a completion
    { itemResults: [{ category: "Top", resultImageUrl: "https://cdn.example.com/top.png" }] },
  ];
  bad.forEach((response, i) => {
    const { calls, sinks, guard } = harness();
    const out = recordTryOnOutcome(guard, i, { response }, sinks);
    assert.equal(out, "empty", `case ${i}`);
    assert.deepEqual([calls.completed, calls.empty, calls.failed], [0, 1, 0], `case ${i}`);
  });
});

test("API error records failure, not completion", () => {
  const { calls, sinks, guard } = harness();
  const out = recordTryOnOutcome(guard, 1, { error: new Error("internal: vertex quota") }, sinks);
  assert.equal(out, "failed");
  assert.deepEqual([calls.completed, calls.empty, calls.failed], [0, 0, 1]);
  assert.equal(calls.failMessages[0], "internal: vertex quota");
});

test("non-Error throwables and long messages are handled", () => {
  const { calls, sinks, guard } = harness();
  recordTryOnOutcome(guard, 1, { error: "x".repeat(500) }, sinks);
  recordTryOnOutcome(guard, 2, { error: undefined }, sinks);
  assert.equal(calls.failMessages[0].length, 200);
  assert.equal(calls.failMessages[1], "unknown error");
});

test("repeated callbacks for the same run never duplicate tracking", () => {
  const { calls, sinks, guard } = harness();
  const ok = { response: { finalImageUrl: "https://cdn.example.com/look.png" } };
  assert.equal(recordTryOnOutcome(guard, 7, ok, sinks), "completed");
  assert.equal(recordTryOnOutcome(guard, 7, ok, sinks), "duplicate");
  // a throw after completion (e.g. in the reveal step) must not add a failure on top
  assert.equal(recordTryOnOutcome(guard, 7, { error: new Error("late") }, sinks), "duplicate");
  assert.deepEqual([calls.completed, calls.empty, calls.failed], [1, 0, 0]);
});

test("a repeated empty result records the signal once; a new run records independently", () => {
  const { calls, sinks, guard } = harness();
  recordTryOnOutcome(guard, 1, { response: {} }, sinks);
  recordTryOnOutcome(guard, 1, { response: {} }, sinks);
  recordTryOnOutcome(guard, 2, { response: { finalImageUrl: "https://cdn.example.com/a.png" } }, sinks);
  assert.deepEqual([calls.completed, calls.empty, calls.failed], [1, 1, 0]);
});

test("parseTryOnResponse keeps the existing parsing of finalImageUrl and itemResults", () => {
  const p = parseTryOnResponse({
    finalImageUrl: "https://cdn.example.com/look.png",
    itemResults: [
      { category: "Top", resultImageUrl: "https://cdn.example.com/top.png" },
      { resultImageUrl: "https://cdn.example.com/x.png" },
      { category: "Shoes", resultImageUrl: null },
      null,
    ],
  });
  assert.equal(p.finalImageUrl, "https://cdn.example.com/look.png");
  assert.deepEqual(p.cards, [
    { category: "Top", resultImageUrl: "https://cdn.example.com/top.png" },
    { category: "Outfit", resultImageUrl: "https://cdn.example.com/x.png" },
  ]);
});
