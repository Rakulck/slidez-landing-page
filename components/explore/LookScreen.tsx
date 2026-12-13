"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  EXPLORE_SEARCH_KEY,
  FOR_YOU,
  OCCASIONS,
  getSimilarLooks,
  getSuggestedLooks,
  lookUrl,
  type Look,
} from "@/lib/explore-looks";
import { LookCard, useSavedLooks } from "./LookCard";
import { layoutMasonry } from "./masonry";
import TryItOn from "./TryItOn";
import "./explore.css";
import "./look.css";

const TABS = OCCASIONS.filter((o) => o !== FOR_YOU) as string[];

/* Tags that name a garment or material; each becomes an "In this look" link. */
const PIECES = ["coat", "trench", "blazer", "jacket", "leather", "puffer", "hoodie", "knit", "sweater", "cardigan", "turtleneck", "shirt", "tee", "dress", "skirt", "trousers", "wide leg", "jeans", "denim", "boots", "bag", "sunglasses", "belt", "linen", "fleece", "satin"];

const columnCount = (w: number) => (w >= 1100 ? 5 : w >= 820 ? 4 : w >= 560 ? 3 : 2);
const exploreUrl = (key: "q" | "o", value: string) => `/explore?${new URLSearchParams({ [key]: value })}`;

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#0a0a0a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export default function LookScreen({ look, initialOccasion }: { look: Look; initialOccasion?: string }) {
  const cameFrom = initialOccasion && TABS.includes(initialOccasion) ? initialOccasion : undefined;
  const [occasion, setOccasion] = useState(cameFrom ?? look.occasions[0]);
  const [backHref, setBackHref] = useState(cameFrom ? exploreUrl("o", cameFrom) : "/explore");
  const { saved, toggleSave, announcement } = useSavedLooks();
  const [occasionNote, setOccasionNote] = useState("");

  /* back keeps the Explore filters you came from */
  useEffect(() => {
    try {
      const qs = sessionStorage.getItem(EXPLORE_SEARCH_KEY);
      if (qs !== null) setBackHref(qs ? `/explore?${qs}` : "/explore");
    } catch {
      /* storage unavailable */
    }
  }, []);

  const pickOccasion = (o: string) => {
    setOccasion(o);
    setOccasionNote(`Suggested for ${o}`);
    const u = new URLSearchParams(window.location.search);
    u.set("o", o);
    window.history.replaceState(window.history.state, "", `?${u}`);
  };

  const pieces = useMemo(() => {
    const named = look.tags.filter((t) => PIECES.includes(t)).slice(0, 5);
    return named.length ? named : look.tags.slice(0, 4);
  }, [look]);

  /* suggested: one sideways row, with arrows on desktop */
  const suggested = useMemo(() => getSuggestedLooks(look, occasion), [look, occasion]);
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });
  const updateEdges = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    setEdges({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    if (trackRef.current) trackRef.current.scrollLeft = 0;
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [suggested, updateEdges]);
  const scrollRail = (dir: number) => {
    const t = trackRef.current;
    if (!t) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollBy({ left: dir * t.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  /* similar styles: masonry of the closest looks, any occasion */
  const similar = useMemo(() => getSimilarLooks(look), [look]);
  const gridRef = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ width: 0, narrow: false });
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const measure = () => setGrid({ width: el.clientWidth, narrow: window.innerWidth <= 760 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const masonry = useMemo(
    () => layoutMasonry(similar, grid.width, columnCount(grid.width), grid.narrow),
    [similar, grid]
  );

  return (
    <div className="ex">
      <main className="lk-wrap">
        {/* centred as one unit, so the back link lines up with the photo */}
        <div className="lk-head">
          <Link className="lk-back" href={backHref}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M11 18l-6-6 6-6" />
            </svg>
            Explore
          </Link>

          <div className="lk-look">
            <div className="lk-left" style={{ "--r": look.w / look.h } as React.CSSProperties}>
              <figure className="lk-shot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={look.src} alt={look.alt ?? look.caption} width={look.w} height={look.h} />
              </figure>

              <div className="lk-pieces">
                <p className="lk-eyebrow">In this look</p>
                <div className="lk-chips">
                  {pieces.map((t) => (
                    <Link key={t} href={exploreUrl("q", t)}>
                      {t[0].toUpperCase() + t.slice(1)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lk-side">
              <p className="lk-eyebrow">
                {look.audience === "men" ? "Men" : "Women"} / {look.occasions.join(", ")}
              </p>
              <h1 className="lk-h1">{look.caption}</h1>

              <TryItOn look={look} occasion={occasion} />
            </div>
          </div>
        </div>

        <section className="lk-more" aria-labelledby="lk-sg-h">
          <div className="lk-mh">
            <div>
              <h2 id="lk-sg-h">Suggested for {occasion.toLowerCase()}</h2>
              {suggested.length === 0 && <p>Nothing for this occasion yet.</p>}
            </div>
            <Link className="lk-all" href={exploreUrl("o", occasion)}>
              See all {occasion.toLowerCase()}
            </Link>
          </div>

          <div className="lk-tabs" role="group" aria-label="Occasion">
            {TABS.map((o) => (
              <button
                key={o}
                className="ex-lk"
                type="button"
                aria-pressed={o === occasion}
                onClick={(e) => {
                  pickOccasion(o);
                  e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}
              >
                {o}
              </button>
            ))}
          </div>

          <div className="lk-rail">
            <button className="lk-arrow l ex-glass" type="button" aria-label="Scroll back" disabled={edges.start} onClick={() => scrollRail(-1)}>
              <Chevron d="M15 6l-6 6 6 6" />
            </button>
            <div className="lk-track" ref={trackRef} onScroll={updateEdges}>
              {suggested.map((x) => (
                <LookCard
                  key={x.id}
                  look={x}
                  href={lookUrl(x.id, occasion)}
                  saved={saved.has(x.id)}
                  onToggleSave={toggleSave}
                  style={{ "--r": x.w / x.h } as React.CSSProperties}
                />
              ))}
            </div>
            <button className="lk-arrow r ex-glass" type="button" aria-label="Scroll forward" disabled={edges.end} onClick={() => scrollRail(1)}>
              <Chevron d="M9 6l6 6-6 6" />
            </button>
          </div>
        </section>

        <section className="lk-more" aria-labelledby="lk-sm-h">
          <div className="lk-mh">
            <h2 id="lk-sm-h">Similar styles</h2>
          </div>
          <div className="lk-grid" ref={gridRef} style={{ height: masonry.height }}>
            {grid.width > 0 &&
              similar.map((x) => {
                const pos = masonry.pos.get(x.id)!;
                return (
                  <LookCard
                    key={x.id}
                    look={x}
                    href={lookUrl(x.id)}
                    saved={saved.has(x.id)}
                    onToggleSave={toggleSave}
                    style={{ width: pos.w, transform: `translate(${pos.x}px, ${pos.y}px)` }}
                  />
                );
              })}
          </div>
        </section>

        <p className="ex-sr" aria-live="polite">
          {announcement}
        </p>
        <p className="ex-sr" aria-live="polite">
          {occasionNote}
        </p>
      </main>
    </div>
  );
}
