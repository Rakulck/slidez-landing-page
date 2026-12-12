"use client";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Look } from "@/lib/explore-looks";

const SAVED_KEY = "slidez.saved";

/** Saves live in this browser until they are wired to account saves. */
export function useSavedLooks() {
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const savedRef = useRef(saved);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      if (Array.isArray(raw)) {
        savedRef.current = new Set(raw.filter((v): v is string => typeof v === "string"));
        setSaved(savedRef.current);
      }
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const toggleSave = useCallback((id: string) => {
    const next = new Set(savedRef.current);
    const on = !next.has(id);
    if (on) next.add(id);
    else next.delete(id);
    savedRef.current = next;
    setSaved(next);
    setAnnouncement(on ? "Saved" : "Removed from saved");
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...next]));
    } catch {
      /* storage unavailable */
    }
  }, []);

  return { saved, toggleSave, announcement };
}

export const SaveIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.6-6.5 4.6v-16a1 1 0 0 1 1-1z" />
  </svg>
);

type LookCardProps = {
  look: Look;
  /** Where "Style this look" goes. */
  href: string;
  saved: boolean;
  onToggleSave: (id: string) => void;
  visible?: boolean;
  style?: CSSProperties;
};

export const LookCard = memo(function LookCard({ look, href, saved, onToggleSave, visible = true, style }: LookCardProps) {
  const [fresh, setFresh] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFresh(false));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) setLoaded(true);
  }, []);

  const className = ["ex-card", fresh ? "new" : "", visible ? "" : "off"].filter(Boolean).join(" ");

  return (
    <article className={className} style={style} aria-hidden={visible ? undefined : true}>
      <div className="ex-ph" style={{ aspectRatio: `${look.w} / ${look.h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          className={loaded ? "ok" : undefined}
          src={look.src}
          alt={look.caption}
          width={look.w}
          height={look.h}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
        />
        <div className="ex-act">
          <button
            className="ex-save ex-glass"
            type="button"
            aria-pressed={saved}
            aria-label={`Save: ${look.caption}`}
            tabIndex={visible ? 0 : -1}
            onClick={() => onToggleSave(look.id)}
          >
            <SaveIcon />
          </button>
          <Link className="ex-style" href={href} aria-label={`Style this look: ${look.caption}`} tabIndex={visible ? 0 : -1}>
            <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
              <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" />
            </svg>
            Style<span className="ex-l2">&nbsp;this look</span>
          </Link>
        </div>
      </div>
      <p className="ex-cap">{look.caption}</p>
    </article>
  );
});
