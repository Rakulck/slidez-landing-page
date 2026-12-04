/**
 * Outcome classification + once-per-run guard for web try-on generations.
 *
 * Dependency-free on purpose (no Firebase / path aliases) so it can be unit-tested
 * with `npm test`. StylistTool supplies the real analytics writers as `sinks`.
 *
 * What counts as a completed generation: the backend response carries a usable
 * `finalImageUrl`, which is the only output image the result renderers
 * (WtwResult and the legacy results panel) actually display. `itemResults`
 * cards are parsed for state/persistence but are never rendered as images, so
 * they alone do not make a run "completed".
 */

export type TryOnCard = { category: string; resultImageUrl: string };

export type ParsedTryOnResponse = {
  /** Raw string value as the UI has always stored it (null when absent / not a string). */
  finalImageUrl: string | null;
  cards: TryOnCard[];
};

/** Parses the executeMultiItemTryOn response. Tolerates null / non-object payloads. */
export function parseTryOnResponse(res: unknown): ParsedTryOnResponse {
  const r = res && typeof res === "object" ? (res as Record<string, unknown>) : {};
  const finalImageUrl = typeof r.finalImageUrl === "string" ? r.finalImageUrl : null;
  const itemResults: unknown[] = Array.isArray(r.itemResults) ? r.itemResults : [];
  const cards = itemResults
    .map((it) => {
      const o = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
      const resultImageUrl = typeof o.resultImageUrl === "string" ? o.resultImageUrl : null;
      if (!resultImageUrl) return null;
      return {
        category: typeof o.category === "string" ? o.category : "Outfit",
        resultImageUrl,
      } satisfies TryOnCard;
    })
    .filter((c): c is TryOnCard => c !== null);
  return { finalImageUrl, cards };
}

/**
 * True when the value can be rendered by `<img src>`: non-blank and an http(s) URL,
 * a data:image URI, or a site-relative path. Whitespace-only / junk strings are not usable.
 */
export function isUsableImageUrl(v: unknown): v is string {
  if (typeof v !== "string") return false;
  const s = v.trim();
  if (!s) return false;
  return /^https?:\/\/\S+$/i.test(s) || /^data:image\/[a-z0-9.+-]+[;,]/i.test(s) || /^\/(?!\/)\S+$/.test(s);
}

export type TryOnOutcome = "completed" | "empty" | "failed";

export type OutcomeSinks = {
  /** Writes the existing completion records (try_on_events / analytics_tryons / analytics_users). */
  completed: (parsed: ParsedTryOnResponse) => void;
  /** Non-counting signal for a response with no usable output image. */
  empty: (parsed: ParsedTryOnResponse) => void;
  /** Non-counting signal for an API/pipeline error. */
  failed: (message: string) => void;
};

/** Remembers which runs already recorded an outcome. One instance per StylistTool. */
export function createOutcomeGuard() {
  const claimed = new Set<number>();
  return {
    /** Returns true the first time a run id is claimed, false on every repeat. */
    claim(runId: number): boolean {
      if (claimed.has(runId)) return false;
      claimed.add(runId);
      return true;
    },
  };
}
export type OutcomeGuard = ReturnType<typeof createOutcomeGuard>;

function errorMessage(err: unknown): string {
  const m = err instanceof Error ? err.message : typeof err === "string" ? err : "unknown error";
  return m.slice(0, 200);
}

/**
 * Records exactly one outcome for a generation run.
 * Pass `response` for a returned payload, or `error` for a thrown failure.
 * Returns the outcome recorded, or "duplicate" if this run already recorded one.
 */
export function recordTryOnOutcome(
  guard: OutcomeGuard,
  runId: number,
  input: { response: unknown } | { error: unknown },
  sinks: OutcomeSinks
): TryOnOutcome | "duplicate" {
  if (!guard.claim(runId)) return "duplicate";
  if ("error" in input) {
    sinks.failed(errorMessage(input.error));
    return "failed";
  }
  const parsed = parseTryOnResponse(input.response);
  if (isUsableImageUrl(parsed.finalImageUrl)) {
    sinks.completed(parsed);
    return "completed";
  }
  sinks.empty(parsed);
  return "empty";
}
