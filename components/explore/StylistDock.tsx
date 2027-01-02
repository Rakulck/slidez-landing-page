"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import type { Look } from "@/lib/explore-looks";

/* Fetched on demand: pages that never open a look don't pay for the sheet or its styles. */
export const preloadLookSheet = () => import("./LookSheet");
const LookSheet = dynamic(preloadLookSheet, { ssr: false });

type OpenLook = (look: Look, occasion: string, trigger?: HTMLElement) => void;

const StylistDockContext = createContext<OpenLook>(() => {});

/** Opens a look in the AI Stylist sheet. */
export const useOpenLook = () => useContext(StylistDockContext);

/**
 * Owns the AI Stylist sheet from the root layout, so the minimised card, and any run behind it,
 * stays put while the visitor moves around the site. It lasts as long as the document does: a
 * reload or leaving the site ends it.
 */
export default function StylistDock({ children }: { children: ReactNode }) {
  const [look, setLook] = useState<Look | null>(null);
  const [occasion, setOccasion] = useState("");
  const [minimized, setMinimized] = useState(false);
  const [used, setUsed] = useState(false);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const router = useRouter();

  const openLook = useCallback<OpenLook>((next, nextOccasion, trigger) => {
    returnFocus.current = trigger ?? null;
    setLook(next);
    setOccasion(nextOccasion);
    setMinimized(false);
    setUsed(true);
  }, []);
  const close = useCallback(() => setLook(null), []);

  /* leaving the page (Back, or a link inside the sheet) tucks the sheet into the corner */
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (look) setMinimized(true);
  }

  /* Many links here are plain <a>, which reload the document and would drop the card. While there
     is one, send same-site links through the router instead. */
  const active = !!look;
  useEffect(() => {
    if (!active) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      const here = window.location;
      // other sites, and anchors on this page, are left to the browser
      if (url.origin !== here.origin || (url.pathname === here.pathname && url.search === here.search)) return;
      e.preventDefault();
      router.push(url.pathname + url.search + url.hash);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [active, router]);

  return (
    <StylistDockContext.Provider value={openLook}>
      {children}
      {used && (
        <>
          {/* the sheet's type, resets and focus rings come from .ex (explore.css) */}
          <div ref={setContainer} className="ex ex-dock" />
          <LookSheet
            look={look}
            occasion={occasion}
            onClose={close}
            minimized={minimized}
            onMinimizedChange={setMinimized}
            returnFocus={returnFocus}
            container={container}
          />
        </>
      )}
    </StylistDockContext.Provider>
  );
}
