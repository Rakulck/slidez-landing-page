"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  EXPLORE_SEARCH_KEY,
  FOR_YOU,
  OCCASIONS,
  fetchLooks,
  lookUrl,
  type Audience,
  type Look,
  type LookFilters,
} from "@/lib/explore-looks";
import { LookCard, useSavedLooks } from "./LookCard";
import { layoutMasonry, type Pos } from "./masonry";
import "./explore.css";

const AUDIENCES: { value: LookFilters["audience"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "women", label: "Women" },
  { value: "men", label: "Men" },
];
const SKELETON_RATIOS = [1.6, 1.25, 2, 1.4, 1.8, 1.1, 1.5, 2, 1.3, 1.7];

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

export default function ExploreClient() {
  const params = useSearchParams();
  const initialOccasion = params.get("o") ?? "";
  const initialAudience = params.get("a");

  const [input, setInput] = useState(params.get("q") ?? "");
  const [query, setQuery] = useState((params.get("q") ?? "").trim());
  const [occasion, setOccasion] = useState<string>(
    (OCCASIONS as readonly string[]).includes(initialOccasion) ? initialOccasion : FOR_YOU
  );
  const [audience, setAudience] = useState<LookFilters["audience"]>(
    initialAudience === "women" || initialAudience === "men" ? (initialAudience as Audience) : "all"
  );

  const [catalog, setCatalog] = useState<Map<string, Look>>(() => new Map());
  const [shownIds, setShownIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(true);
  const { saved, toggleSave, announcement } = useSavedLooks();
  const [gridWidth, setGridWidth] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [away, setAway] = useState(false);

  const gridRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reqId = useRef(0);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  /* fetch whenever a filter changes; the grid only dims if a fetch is slow */
  useEffect(() => {
    const my = ++reqId.current;
    const slow = setTimeout(() => setBusy(true), 150);
    fetchLooks({ q: query, occasion, audience }).then((res) => {
      if (my !== reqId.current) return;
      clearTimeout(slow);
      setCatalog((prev) => {
        const next = new Map(prev);
        res.forEach((l) => next.set(l.id, l));
        return next;
      });
      setShownIds(res.map((l) => l.id));
      setLoaded(true);
      setBusy(false);
    });
    return () => clearTimeout(slow);
  }, [query, occasion, audience]);

  /* keep the filters in the URL so a view can be shared or reloaded */
  useEffect(() => {
    const u = new URLSearchParams();
    if (query) u.set("q", query);
    if (occasion !== FOR_YOU) u.set("o", occasion);
    if (audience !== "all") u.set("a", audience);
    const qs = u.toString();
    window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname);
    try {
      sessionStorage.setItem(EXPLORE_SEARCH_KEY, qs);
    } catch {
      /* storage unavailable */
    }
  }, [query, occasion, audience]);

  /* result count, announced as you filter */
  const count = shownIds.length;
  const countText = loaded && count ? `${count} look${count > 1 ? "s" : ""}` : "";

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
    () => shownIds.map((id) => catalog.get(id)).filter((l): l is Look => !!l),
    [shownIds, catalog]
  );
  const shownSet = useMemo(() => new Set(shownIds), [shownIds]);
  const masonry = useMemo(
    () => layoutMasonry(shownLooks, gridWidth, columnCount(gridWidth), narrow),
    [shownLooks, gridWidth, narrow]
  );
  const skeleton = useMemo(() => (gridWidth ? skeletonBlocks(gridWidth, narrow) : null), [gridWidth, narrow]);
  const showEmpty = loaded && count === 0;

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
    debounce.current = setTimeout(() => setQuery(value.trim()), 200);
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
    <div className="ex">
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
        </div>

        <section
          id="ex-grid"
          ref={gridRef}
          className="ex-grid"
          aria-label="Outfit inspiration"
          aria-busy={busy}
          hidden={showEmpty}
          style={{ height: loaded ? masonry.height : skeleton?.height }}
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
          {[...catalog.values()].map((look) => {
            const pos = masonry.pos.get(look.id);
            return (
              <LookCard
                key={look.id}
                look={look}
                href={lookUrl(look.id, occasion)}
                visible={shownSet.has(look.id)}
                saved={saved.has(look.id)}
                onToggleSave={toggleSave}
                style={pos ? { width: pos.w, transform: `translate(${pos.x}px, ${pos.y}px)` } : { width: 0 }}
              />
            );
          })}
        </section>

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
    </div>
  );
}
