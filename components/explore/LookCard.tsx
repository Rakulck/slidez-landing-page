"use client";

import { memo, useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import type { Look } from "@/lib/explore-looks";
import { imageSources } from "@/lib/explore-search";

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

/* Save is hidden for now, on the Explore cards and on the Stylist result. */
export const SHOW_SAVE = false;

export const SaveIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.6-6.5 4.6v-16a1 1 0 0 1 1-1z" />
  </svg>
);

const sparkle = (
  <svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true">
    <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" />
  </svg>
);

type LookCardProps = {
  look: Look;
  /** Where "Style this look" goes. Not used when `onOpen` is given. */
  href: string;
  /** Open the look in place (Explore's outfit sheet) instead of navigating to `href`. */
  onOpen?: (look: Look, trigger: HTMLElement) => void;
  saved: boolean;
  onToggleSave: (id: string) => void;
  visible?: boolean;
  style?: CSSProperties;
  /** The photo could not be loaded (a removed or blocked image): the grid drops the card. */
  onBroken?: (id: string) => void;
  /** The photo's real size, once it is known, so the masonry can lay out at its true height. */
  onMeasure?: (id: string, w: number, h: number) => void;
  /** A real URL for the card, so the photo is an ordinary link until the sheet takes over the click. */
  openHref?: string;
  /** Rendered by the server: shown at once, without the fade-in a freshly fetched card gets. */
  instant?: boolean;
  /** Above the fold: load now instead of lazily. */
  priority?: boolean;
  /** How wide the photo is drawn, for choosing between its image sizes. */
  sizes?: string;
};

export const LookCard = memo(function LookCard({
  look,
  href,
  onOpen,
  saved,
  onToggleSave,
  visible = true,
  style,
  onBroken,
  onMeasure,
  openHref,
  instant = false,
  priority = false,
  sizes,
}: LookCardProps) {
  const [fresh, setFresh] = useState(!instant);
  const [loaded, setLoaded] = useState(instant);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFresh(false));
    return () => cancelAnimationFrame(raf);
  }, []);

  const reportSize = useCallback(
    (img: HTMLImageElement) => {
      if (!look.sized && img.naturalWidth > 0 && img.naturalHeight > 0) onMeasure?.(look.id, img.naturalWidth, img.naturalHeight);
    },
    [look.id, look.sized, onMeasure]
  );

  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) {
      setLoaded(true);
      reportSize(img);
    } else if (img?.complete && img.currentSrc) {
      // a server-rendered photo that failed before this component hydrated never fires onError
      onBroken?.(look.id);
    }
  }, [reportSize, onBroken, look.id]);

  const open = onOpen ? (el: HTMLElement) => onOpen(look, el) : undefined;
  const className = ["ex-card", fresh ? "new" : "", visible ? "" : "off"].filter(Boolean).join(" ");

  return (
    <article className={className} style={style} aria-hidden={visible ? undefined : true}>
      <div className="ex-ph" style={{ aspectRatio: `${look.w} / ${look.h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          className={loaded ? "ok" : undefined}
          src={look.src}
          {...(sizes ? { ...imageSources(look.src), sizes } : {})}
          alt={look.alt ?? look.caption}
          width={look.w}
          height={look.h}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          onLoad={(e) => {
            setLoaded(true);
            reportSize(e.currentTarget);
          }}
          onError={() => onBroken?.(look.id)}
        />
        {open &&
          (openHref ? (
            // a real link for crawlers, new tabs and "copy link"; a plain click opens the sheet instead
            <a
              className="ex-open"
              href={openHref}
              data-look-id={look.id}
              aria-haspopup="dialog"
              aria-label={`Open look: ${look.caption}`}
              tabIndex={visible ? 0 : -1}
              onClick={(e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                open(e.currentTarget);
              }}
            />
          ) : (
            // one tab stop for the whole photo; Save sits above it
            <button
              className="ex-open"
              type="button"
              data-look-id={look.id}
              aria-haspopup="dialog"
              aria-label={`Open look: ${look.caption}`}
              tabIndex={visible ? 0 : -1}
              onClick={(e) => open(e.currentTarget)}
            />
          ))}
        <div className="ex-act">
          {SHOW_SAVE && (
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
          )}
          {open ? (
            <span className="ex-style" aria-hidden="true">
              {sparkle}
              Style<span className="ex-l2">&nbsp;this look</span>
            </span>
          ) : (
            <Link className="ex-style" href={href} aria-label={`Style this look: ${look.caption}`} tabIndex={visible ? 0 : -1}>
              {sparkle}
              Style<span className="ex-l2">&nbsp;this look</span>
            </Link>
          )}
        </div>
      </div>
      <p
        className="ex-cap"
        // the photo's button is the keyboard path; the name is a bigger target for a mouse or finger
        onClick={open ? (e) => open(e.currentTarget.parentElement?.querySelector<HTMLElement>(".ex-open") ?? e.currentTarget) : undefined}
        style={open ? { cursor: "pointer" } : undefined}
      >
        {look.caption}
      </p>
    </article>
  );
});
