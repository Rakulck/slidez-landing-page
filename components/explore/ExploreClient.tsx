"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  EXPLORE_SEARCH_KEY,
  FOR_YOU,
  OCCASIONS,
  fetchLookPage,
  lookUrl,
  type Audience,
  type ExploreSeed,
  type Look,
  type LookFilters,
} from "@/lib/explore-looks";
import {
  applySeededShuffle,
  exploreDailySeed,
  exploreFeedRotationSeed,
  exploreHref,
} from "@/lib/explore-search";
import { matchCollection } from "@/lib/collections";
import { LookCard, useSavedLooks } from "./LookCard";
import LookSheet from "./LookSheet";
import { layoutMasonry, type Pos } from "./masonry";
import "./explore.css";

const AUDIENCES: { value: LookFilters["audience"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
];
/** How wide a card is drawn at each column count (see columnCount), for choosing an image size. */
const CARD_SIZES = "(min-width: 1180px) 19vw, (min-width: 880px) 24vw, (min-width: 560px) 32vw, 48vw";
const EAGER_CARDS = 6;
const SKELETON_RATIOS = [1.6, 1.25, 2, 1.4, 1.8, 1.1, 1.5, 2, 1.3, 1.7];
const REFRESH_NONCE_KEY = "slidez.explore.refresh";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── layout helpers ──────────────────────────────────────────── */

const columnCount = (w: number) => (w >= 1180 ? 5 : w >= 880 ? 4 : w >= 560 ? 3 : 2);
const isNarrow = () => typeof window !== "undefined" && window.innerWidth <= 760;

function skeletonBlocks(width: number, narrow: boolean) {
  const n = columnCount(width);
  const gap = narrow ? 10 : 16;
  const cw = (width - gap * (n - 1)) / n;
  const heights = new Array<number>(n).fill(0);
  const blocks: (Pos & { h: number })[] = [];
  for (let i = 0; i < n * 3; i++) {
    const c = heights.indexOf(Math.min(...heights));
    const h = cw * SKELETON_RATIOS[i % SKELETON_RATIOS.length];
    blocks.push({ x: c * (cw + gap), y: heights[c], w: cw, h });
    heights[c] += h + gap * 1.5 + 30;
  }
  return { blocks, height: Math.max(...heights) };
}

/* ── icons ───────────────────────────────────────────────────── */

const SearchIcon = ({ size = 18 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="#0a0a0a" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-4.2-4.2" />
  </svg>
);

/* ── page ────────────────────────────────────────────────────── */

type ExploreClientProps = {
  /** The first batch, already rendered by the server. Without it the page fetches it itself. */
  seed?: ExploreSeed | null;
  /** A look to open in the sheet on arrival (/explore?look=<id>). */
  initialLook?: Look | null;
};

export default function ExploreClient({ seed = null, initialLook = null }: ExploreClientProps) {
  const params = useSearchParams();
  const initialOccasion = seed ? seed.filters.occasion : (params.get("o") ?? "");
  const initialAudience = seed ? seed.filters.audience : params.get("a");
  const initialQ = seed ? seed.filters.q : (params.get("q") ?? "");

  const [input, setInput] = useState(initialQ);
  const [query, setQuery] = useState(initialQ.trim());
  const [occasion, setOccasion] = useState<string>(
    (OCCASIONS as readonly string[]).includes(initialOccasion) ? initialOccasion : FOR_YOU
  );
  const [audience, setAudience] = useState<LookFilters["audience"]>(
    initialAudience === "women" || initialAudience === "men" ? (initialAudience as Audience) : "all"
  );

  const [catalog, setCatalog] = useState<Map<string, Look>>(() => new Map((seed?.looks ?? []).map((l) => [l.id, l])));
  const [shownIds, setShownIds] = useState<string[]>(() => (seed?.looks ?? []).map((l) => l.id));
  const [loaded, setLoaded] = useState(!!seed);
  const [busy, setBusy] = useState(!seed);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(seed ? "ready" : "loading");
  const [total, setTotal] = useState(seed?.total ?? 0);
  const [hasMore, setHasMore] = useState(seed?.hasMore ?? false);
  const [pageNo, setPageNo] = useState((seed?.page ?? 0) + 1); // the batch "Show more looks" will load
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  /* photos that would not load (a removed or blocked pin): left out of the grid */
  const [broken, setBroken] = useState<Set<string>>(() => new Set());
  const { saved, toggleSave, announcement } = useSavedLooks();
  const [gridWidth, setGridWidth] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [away, setAway] = useState(false);

  /* the outfit sheet: opens over the grid, so filters, scroll and the URL stay as they are */
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null);
  const [sheetLook, setSheetLook] = useState<Look | null>(initialLook);
  const [sheetMinimized, setSheetMinimized] = useState(false);
  const sheetTrigger = useRef<HTMLElement | null>(null);
  const openLook = useCallback((look: Look, trigger: HTMLElement) => {
    sheetTrigger.current = trigger;
    setSheetLook(look);
    setSheetMinimized(false);
  }, []);
  const closeLook = useCallback(() => setSheetLook(null), []);

  const gridRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /* Every filter change starts a new generation. Responses (and load-more pages) from an older
     generation are dropped, and their requests aborted, so a slow reply can never replace newer results. */
  const reqId = useRef(0);
  const aborter = useRef<AbortController | null>(null);
  const filtersRef = useRef<LookFilters>({ q: "", occasion: FOR_YOU, audience: "all" });
  /* the server-rendered batch stands in for the first fetch, until a filter or a retry replaces it */
  const seedRef = useRef({ seed, stale: false });
  const seedIds = useRef(new Set((seed?.looks ?? []).map((l) => l.id)));
  const shownRef = useRef<string[]>((seed?.looks ?? []).map((l) => l.id));
  const nextPage = useRef((seed?.page ?? 0) + 1);
  /* while the seeded slice (?page=N) is what is on screen, the URL keeps saying so */
  const urlPage = useRef(seed?.page ?? 0);
  const [onSeedPage, setOnSeedPage] = useState((seed?.page ?? 0) > 0);
  const moreInFlight = useRef(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const hasRun = useRef(false);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);
  const refreshNonceRef = useRef(0);
  const daySeedRef = useRef(0);

  const orderBrowseLooks = useCallback((looks: Look[], filters: LookFilters, page: number): Look[] => {
    if (filters.q) return looks;
    const daySeed = daySeedRef.current || exploreDailySeed();
    return applySeededShuffle(
      looks,
      exploreFeedRotationSeed({
        daySeed,
        refreshNonce: refreshNonceRef.current,
        occasion: filters.occasion,
        audience: filters.audience,
        page,
      })
    );
  }, []);

  /* Detect browser refresh via sessionStorage + Navigation Timing after hydration so SSR matches
     the initial client pass, then reshuffle the already-seeded looks in memory without refetching. */
  useEffect(() => {
    const daySeed = exploreDailySeed();
    daySeedRef.current = daySeed;
    let nonce = 0;
    try {
      const raw = sessionStorage.getItem(REFRESH_NONCE_KEY);
      const base = raw !== null && Number.isFinite(Number(raw)) && Number(raw) >= 0 ? Math.floor(Number(raw)) : 0;
      const nav = performance.getEntriesByType?.("navigation")?.[0] as PerformanceNavigationTiming | undefined;
      const isReloadOrRevisit = nav?.type === "reload" || (raw !== null && nav?.type !== "back_forward");
      nonce = isReloadOrRevisit ? base + 1 : base;
      sessionStorage.setItem(REFRESH_NONCE_KEY, String(nonce));
    } catch {
      /* storage unavailable */
    }
    refreshNonceRef.current = nonce;

    const sd = seedRef.current;
    if (nonce > 0 && sd.seed && !sd.seed.filters.q && sd.seed.looks.length > 1) {
      const shuffled = applySeededShuffle(
        sd.seed.looks,
        exploreFeedRotationSeed({
          daySeed,
          refreshNonce: nonce,
          occasion: sd.seed.filters.occasion,
          audience: sd.seed.filters.audience,
          page: sd.seed.page,
        })
      );
      const ids = shuffled.map((l) => l.id);
      shownRef.current = ids;
      setShownIds(ids);
    }
  }, []);

  /* fetch the first page whenever a filter changes; the grid only dims if a fetch is slow */
  useEffect(() => {
    const my = ++reqId.current;
    aborter.current?.abort();
    const ac = new AbortController();
    aborter.current = ac;
    const filters: LookFilters = { q: query, occasion, audience };
    filtersRef.current = filters;
    moreInFlight.current = false;

    const sd = seedRef.current;
    if (
      sd.seed && !sd.stale && retry === 0 &&
      sd.seed.filters.q === query && sd.seed.filters.occasion === occasion && sd.seed.filters.audience === audience
    ) {
      hasRun.current = true;
      return; // the server already rendered these looks
    }
    sd.stale = true;
    urlPage.current = 0;
    setOnSeedPage(false);
    nextPage.current = 1; // a new query or filter always starts again from the first page
    setPageNo(1);
    // new results start at the top: staying deep in a page that just got shorter would also
    // leave "Show more looks" in view and pull in pages nobody asked for
    const grid = gridRef.current;
    if (hasRun.current && grid) {
      const top = grid.getBoundingClientRect().top + window.scrollY - 150; // clear of the sticky filter bar
      if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    }
    hasRun.current = true;
    setLoadingMore(false);
    setMoreFailed(false);
    setStatus("loading");
    const slow = setTimeout(() => setBusy(true), 150);

    fetchLookPage(filters, 0, ac.signal)
      .then((res) => {
        if (my !== reqId.current) return;
        clearTimeout(slow);
        const ordered = orderBrowseLooks(res.looks, filters, 0);
        const ids = ordered.map((l) => l.id);
        setCatalog((prev) => {
          // keep what was just on screen so it can fade out; anything older is dropped
          const next = new Map<string, Look>();
          shownRef.current.forEach((id) => {
            const old = prev.get(id);
            if (old) next.set(id, old);
          });
          ordered.forEach((l) => {
            const old = prev.get(l.id);
            next.set(l.id, old?.sized ? { ...l, w: old.w, h: old.h, sized: true } : l);
          });
          return next;
        });
        shownRef.current = ids;
        setShownIds(ids);
        setPageNo(1);
        setTotal(res.total);
        setHasMore(res.hasMore);
        setStatus("ready");
        setLoaded(true);
        setBusy(false);
      })
      .catch((err) => {
        if (my !== reqId.current || (err instanceof DOMException && err.name === "AbortError")) return;
        clearTimeout(slow);
        shownRef.current = [];
        setShownIds([]);
        setTotal(0);
        setHasMore(false);
        setLoaded(false);
        setStatus("error");
        setBusy(false);
      });

    return () => clearTimeout(slow);
  }, [query, occasion, audience, retry]);

  useEffect(() => () => aborter.current?.abort(), []);

  /* the next page, for the current filters */
  const loadMore = useCallback(() => {
    if (moreInFlight.current) return;
    const my = reqId.current;
    const page = nextPage.current;
    moreInFlight.current = true;
    setLoadingMore(true);
    setMoreFailed(false);
    fetchLookPage(filtersRef.current, page, aborter.current?.signal)
      .then((res) => {
        if (my !== reqId.current) return;
        const have = new Set(shownRef.current);
        const ordered = orderBrowseLooks(res.looks, filtersRef.current, page);
        const fresh = ordered.filter((l) => !have.has(l.id));
        setCatalog((prev) => {
          const next = new Map(prev);
          fresh.forEach((l) => {
            if (!next.has(l.id)) next.set(l.id, l);
          });
          return next;
        });
        shownRef.current = [...shownRef.current, ...fresh.map((l) => l.id)];
        setShownIds(shownRef.current);
        nextPage.current = page + 1;
        setPageNo(page + 1);
        setTotal(res.total);
        setHasMore(res.hasMore);
      })
      .catch((err) => {
        if (my !== reqId.current || (err instanceof DOMException && err.name === "AbortError")) return;
        setMoreFailed(true);
      })
      .finally(() => {
        if (my !== reqId.current) return;
        moreInFlight.current = false;
        setLoadingMore(false);
      });
  }, []);

  /* load the next page as the "Show more looks" button nears the viewport */
  const visibleCount = shownIds.length;
  useEffect(() => {
    const el = moreRef.current;
    if (!el || status !== "ready" || !hasMore || loadingMore || moreFailed) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && loadMore(), { rootMargin: "700px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [status, hasMore, loadingMore, moreFailed, loadMore, visibleCount]);

  const dropBroken = useCallback((id: string) => setBroken((prev) => (prev.has(id) ? prev : new Set(prev).add(id))), []);

  /* records carry no image size: cards report it when the photo loads, and the masonry re-lays out once per frame */
  const pendingSizes = useRef(new Map<string, [number, number]>());
  const sizeFrame = useRef<number | undefined>(undefined);
  const measureLook = useCallback((id: string, w: number, h: number) => {
    pendingSizes.current.set(id, [w, h]);
    if (sizeFrame.current !== undefined) return;
    sizeFrame.current = requestAnimationFrame(() => {
      sizeFrame.current = undefined;
      const batch = pendingSizes.current;
      pendingSizes.current = new Map();
      setCatalog((prev) => {
        const next = new Map(prev);
        batch.forEach(([bw, bh], bid) => {
          const l = next.get(bid);
          if (l && !l.sized) next.set(bid, { ...l, w: bw, h: bh, sized: true });
        });
        return next;
      });
    });
  }, []);
  useEffect(() => () => {
    if (sizeFrame.current !== undefined) cancelAnimationFrame(sizeFrame.current);
  }, []);

  /* keep the filters in the URL so a view can be shared or reloaded */
  useEffect(() => {
    const u = new URLSearchParams();
    if (query) u.set("q", query);
    if (occasion !== FOR_YOU) u.set("o", occasion);
    if (audience !== "all") u.set("a", audience);
    if (urlPage.current > 0) u.set("page", String(urlPage.current));
    const qs = u.toString();
    window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
    try {
      sessionStorage.setItem(EXPLORE_SEARCH_KEY, qs);
    } catch {
      /* storage unavailable */
    }
  }, [query, occasion, audience]);

  /* result count, announced as you filter */
  const visibleIds = useMemo(() => shownIds.filter((id) => !broken.has(id)), [shownIds, broken]);
  const count = visibleIds.length;
  const countText = status === "ready" && count ? `${Math.max(total, count).toLocaleString("en-US")} look${total > 1 ? "s" : ""}` : "";

  /* masonry width */
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => {
      // a hidden grid (empty state) measures 0; keep the last real width so it re-lays out cleanly
      if (el.clientWidth > 0) setGridWidth(el.clientWidth);
      setNarrow(isNarrow());
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shownLooks = useMemo(
    () => visibleIds.map((id) => catalog.get(id)).filter((l): l is Look => !!l),
    [visibleIds, catalog]
  );
  const shownSet = useMemo(() => new Set(visibleIds), [visibleIds]);
  const masonry = useMemo(
    () => layoutMasonry(shownLooks, gridWidth, columnCount(gridWidth), narrow),
    [shownLooks, gridWidth, narrow]
  );
  const skeleton = useMemo(() => (gridWidth ? skeletonBlocks(gridWidth, narrow) : null), [gridWidth, narrow]);
  /* until the grid is measured (the server render, and the first client render that must match it)
     cards flow in CSS columns; then the masonry takes over */
  const prelayout = gridWidth === 0 && loaded;
  /* a reviewed collection for this search, linked above the results; the live results stay as they are */
  const collection = useMemo(() => matchCollection(query, audience), [query, audience]);
  const showEmpty = status === "ready" && count === 0 && !hasMore;
  const showError = status === "error";

  /* the bar picks up the glass once it sticks; a search button appears when the field is off screen */
  useEffect(() => {
    const bar = barRef.current;
    const form = formRef.current;
    if (!bar || !form) return;
    const tick = () => {
      const top = parseFloat(getComputedStyle(bar).top) || 84;
      setStuck(bar.getBoundingClientRect().top <= top + 0.5 && window.scrollY > 0);
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { rootMargin: "-90px 0px 0px 0px" });
    io.observe(form);
    return () => {
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      io.disconnect();
    };
  }, []);

  /* "/" jumps to the search field */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/input|textarea|select/i.test(document.activeElement?.tagName ?? "")) return;
      e.preventDefault();
      inputRef.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => clearTimeout(debounce.current), []);

  /* search: typing filters after a short pause */
  const onInput = (value: string) => {
    setInput(value);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setQuery(value.trim()), 250);
  };
  const clearSearch = (refocus = false) => {
    clearTimeout(debounce.current);
    setInput("");
    setQuery("");
    if (refocus) inputRef.current?.focus();
  };

  const goToSearch = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    inputRef.current?.focus({ preventScroll: true });
  };

  /* empty state copy */
  const emptyParts: string[] = [];
  if (occasion !== FOR_YOU) emptyParts.push(occasion.toLowerCase());
  if (audience !== "all") emptyParts.push(`for ${audience}`);

  const stylistHref = `/ai-stylist${query ? `?prompt=${encodeURIComponent(query)}` : ""}`;
  const audienceIndex = AUDIENCES.findIndex((a) => a.value === audience);

  return (
    <div className="ex" ref={setRootEl}>
      <main className="ex-wrap">
        <div className="ex-head">
          <h1 className="ex-h1">Find your next look.</h1>
          <form
            ref={formRef}
            className={`ex-sf${input ? " has" : ""}`}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              clearTimeout(debounce.current);
              setQuery(input.trim());
            }}
          >
            <SearchIcon />
            <label className="ex-sr" htmlFor="ex-q">
              Search outfits, styles, or occasions
            </label>
            <input
              id="ex-q"
              ref={inputRef}
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search outfits, styles, or occasions"
              aria-controls="ex-grid"
              value={input}
              onChange={(e) => onInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && input) clearSearch();
              }}
            />
            <kbd aria-hidden="true">/</kbd>
            <button className="ex-clr" type="button" aria-label="Clear search" onClick={() => clearSearch(true)}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          </form>
        </div>

        <div ref={barRef} className={`ex-bar ex-glass${stuck ? " stuck" : ""}${away ? " away" : ""}`}>
          <button className="ex-find" type="button" aria-label="Search" tabIndex={away ? 0 : -1} onClick={goToSearch}>
            <SearchIcon size={17} />
          </button>
          <div className="ex-occ" role="group" aria-label="Occasion">
            {OCCASIONS.map((o) => (
              <button
                key={o}
                className="ex-lk"
                type="button"
                aria-pressed={o === occasion}
                onClick={(e) => {
                  setOccasion(o);
                  e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}
              >
                {o}
              </button>
            ))}
          </div>
          <div className="ex-tg" role="group" aria-label="Show looks for" style={{ "--i": audienceIndex } as React.CSSProperties}>
            <span className="ex-knob" aria-hidden="true" />
            {AUDIENCES.map((a) => (
              <button key={a.value} type="button" aria-pressed={a.value === audience} onClick={() => setAudience(a.value)}>
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ex-meta">
          <p className="ex-count" aria-live="polite">
            {countText}
          </p>
          {collection && (
            <p className="ex-coll">
              <Link href={collection.path}>
                See {collection.label} <span aria-hidden="true">→</span>
              </Link>
            </p>
          )}
        </div>

        <section
          id="ex-grid"
          ref={gridRef}
          className={`ex-grid${prelayout ? " pre" : ""}`}
          aria-label="Outfit inspiration"
          aria-busy={busy}
          hidden={showEmpty || showError}
          style={{ height: prelayout ? undefined : loaded ? masonry.height : skeleton?.height }}
        >
          {!loaded &&
            skeleton?.blocks.map((b, i) => (
              <div
                key={i}
                className="ex-sk"
                aria-hidden="true"
                style={{ width: b.w, height: b.h, transform: `translate(${b.x}px, ${b.y}px)` }}
              />
            ))}
          {[...shownLooks, ...[...catalog.values()].filter((l) => !shownSet.has(l.id))].map((look) => {
            const pos = masonry.pos.get(look.id);
            const fromServer = seedIds.current.has(look.id);
            return (
              <LookCard
                key={look.id}
                look={look}
                href={lookUrl(look.id, occasion)}
                openHref={exploreHref({ look: look.id })}
                instant={fromServer}
                priority={fromServer && shownIds.indexOf(look.id) >= 0 && shownIds.indexOf(look.id) < EAGER_CARDS}
                sizes={CARD_SIZES}
                onOpen={openLook}
                visible={shownSet.has(look.id)}
                saved={saved.has(look.id)}
                onToggleSave={toggleSave}
                onBroken={dropBroken}
                onMeasure={measureLook}
                style={prelayout ? undefined : pos ? { width: pos.w, transform: `translate(${pos.x}px, ${pos.y}px)` } : { width: 0 }}
              />
            );
          })}
        </section>

        {status === "ready" && hasMore && (
          <div className="ex-more" ref={moreRef}>
            {moreFailed && <p role="alert">We couldn’t load more looks.</p>}
            {/* a real link to the next batch for crawlers and no-script visitors; with scripts it loads in place */}
            <a
              className="ex-ul"
              href={exploreHref({ q: query, occasion, audience, page: pageNo })}
              rel="next"
              aria-disabled={loadingMore || undefined}
              onClick={(e) => {
                e.preventDefault();
                if (!loadingMore) loadMore();
              }}
            >
              {loadingMore ? "Loading more looks…" : moreFailed ? "Try again" : "Show more looks"}
            </a>
            {onSeedPage && (
              <a className="ex-ul ex-prev" href={exploreHref({ q: query, occasion, audience, page: (seed?.page ?? 1) - 1 })} rel="prev">
                Earlier looks
              </a>
            )}
          </div>
        )}

        {showError && (
          <div className="ex-empty" role="alert">
            <h2>We couldn’t load looks</h2>
            <p>Something went wrong on our end, or your connection dropped. Give it another try.</p>
            <div className="ex-do">
              <button className="ex-btn" type="button" onClick={() => setRetry((n) => n + 1)}>
                Try again
              </button>
            </div>
          </div>
        )}

        {showEmpty && (
          <div className="ex-empty" aria-live="polite">
            <h2>{query ? `No looks match “${query}”` : "No looks here yet"}</h2>
            <p>
              {emptyParts.length
                ? `Nothing in ${emptyParts.join(" ")} right now. Try a broader search, or let the AI stylist build one.`
                : "Try a broader search, or let the AI stylist build one."}
            </p>
            <div className="ex-do">
              {query && (
                <button className="ex-ul" type="button" onClick={() => clearSearch(true)}>
                  Clear search
                </button>
              )}
              {occasion !== FOR_YOU && (
                <button className="ex-ul" type="button" onClick={() => setOccasion(FOR_YOU)}>
                  All occasions
                </button>
              )}
              {audience !== "all" && (
                <button className="ex-ul" type="button" onClick={() => setAudience("all")}>
                  Everyone
                </button>
              )}
              <Link className="ex-btn" href={stylistHref}>
                Ask the AI stylist
              </Link>
            </div>
          </div>
        )}

        <p className="ex-sr" aria-live="polite">
          {announcement}
        </p>
      </main>

      <LookSheet look={sheetLook} occasion={occasion} onClose={closeLook} minimized={sheetMinimized} onMinimizedChange={setSheetMinimized} returnFocus={sheetTrigger} container={rootEl} />
    </div>
  );
}
