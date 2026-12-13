"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { trackDownloadClick } from "@/lib/gtag";
import { EXPLORE_ENABLED } from "@/lib/features";
import { useNavbarTheme } from "@/hooks/useNavbarTheme";
import NavAccount from "./NavAccount";
import "./site-nav.css";

const DOWNLOAD_URL = "/download";
const CTA_TEXT = "Download App";
const APPLE_PATH =
  "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";

// `secondary` links leave the bar first (≤900px) and live only in the hamburger menu.
// Same order as the home hero's nav (Explore, AI Stylist, How it works, Blogs). Explore only exists
// where EXPLORE_ENABLED (dev and preview); the live site's nav is unchanged.
const LINKS: readonly { label: string; href: string; secondary: boolean }[] = [
  ...(EXPLORE_ENABLED ? [{ label: "Explore", href: "/explore", secondary: false }] : []),
  { label: "AI Stylist", href: "/ai-stylist", secondary: false },
  { label: "How it works", href: "/#how-it-works", secondary: true },
  { label: "Blogs", href: "/blog", secondary: true },
];

function isCurrent(pathname: string, href: string) {
  const isSection = href === "/blog" || href === "/explore";
  return pathname === href || (isSection && pathname.startsWith(`${href}/`));
}

/**
 * The site-wide nav: the home page hero's nav (wordmark, links, glass sign-in /
 * download group) that morphs into a floating glass pill on scroll.
 */
export default function Navbar() {
  const pathname = usePathname();
  const navTheme = useNavbarTheme();
  const [scrolled, setScrolled] = useState(false);
  // Above 1100px the home hero scales its 1440x900 stage to fit the window (Hero.tsx fit()).
  // Scale this nav the same way so it measures the same on every page.
  const [fitK, setFitK] = useState(1);
  // Narrow widths: the bar slides away while scrolling down and returns on any scroll up.
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  // Narrow widths: links that don't fit the single-row bar move into a hamburger menu.
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () =>
      setFitK(
        window.innerWidth <= 1100
          ? 1
          : Math.min(1, window.innerHeight / 900, window.innerWidth / 1440),
      );
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // Close the menu on navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || burgerRef.current?.contains(t)) return;
      setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    const close = () => setMenuOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", close);
    };
  }, [menuOpen]);

  // Keep the bar on screen while its menu is open.
  const barHidden = hidden && !menuOpen;

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (y <= 80) {
        setHidden(false);
        lastY.current = y;
      } else if (Math.abs(y - lastY.current) > 6) {
        setHidden(y > lastY.current);
        lastY.current = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="sn"
      style={{ "--sn-k": fitK } as CSSProperties}
      data-scrolled={scrolled}
      data-hidden={barHidden}
      data-theme={navTheme === "dark-bg" ? "dark" : "light"}
    >
      <nav className="sn-bar" aria-label="Main navigation">
        <Link className="sn-wm" href="/">
          Slidez
        </Link>

        <div className="sn-links">
          {LINKS.map(({ label, href, secondary }) => (
            <Link
              key={href}
              href={href}
              className={secondary ? "sn-link-2" : undefined}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="sn-rg">
          <NavAccount />
          <a
            className="sn-btn"
            href={DOWNLOAD_URL}
            onClick={trackDownloadClick}
            data-track="nav_download_app_clicked"
          >
            {CTA_TEXT}
            <svg className="apl" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={APPLE_PATH} fill="currentColor" />
            </svg>
          </a>
        </div>

        <button
          ref={burgerRef}
          type="button"
          className="sn-burger"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="sn-panel"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        {menuOpen && (
          <div ref={panelRef} id="sn-panel" className="sn-panel">
            {LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent(pathname, href) ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
