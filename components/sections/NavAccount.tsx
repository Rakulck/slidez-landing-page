"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { linkAnonymousWithGoogle, signOutUser } from "@/lib/auth";
import "./nav-account.css";

function GoogleLogo() {
  return (
    <svg className="na-g" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function Avatar({ src, name }: { src: string | null; name: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="na-av" src={src} alt="" referrerPolicy="no-referrer" />;
  }
  return (
    <span className="na-av" aria-hidden="true">
      {name.charAt(0).toUpperCase() || "?"}
    </span>
  );
}

/** Opens Google's account chooser popup. Anonymous sessions are upgraded in place (history kept). */
export async function startGoogleSignIn(): Promise<boolean> {
  try {
    await linkAnonymousWithGoogle();
    return true;
  } catch {
    return false;
  }
}

/** Light or dark menu, picked from the trigger's text color (light text → dark surface). */
function themeFor(el: HTMLElement): "light" | "dark" {
  const m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g);
  if (!m) return "light";
  const [r, g, b] = m.map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140 ? "dark" : "light";
}

type MenuState = { top: number; right: number; theme: "light" | "dark" };

/**
 * Nav account control, used by the site Navbar and the home page Hero nav.
 * Signed out: a "G Google" button that opens Google's account chooser in a popup,
 * listing every Google account signed in on the device.
 * Signed in: avatar + first name; clicking it opens a glass dropdown with Sign out.
 *
 * The dropdown is portaled to <body> with fixed positioning: both navs use
 * backdrop-filter / transforms, which would clip it or stop its blur from seeing the page.
 */
export default function NavAccount({ buttonClassName = "sn-signin" }: { buttonClassName?: string }) {
  const { user, loading } = useAuth();
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const open = menu !== null;

  useEffect(() => {
    if (!open) return;
    const close = () => setMenu(null);
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (wrapRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    // The navs morph / slide on scroll, so just close rather than chase them.
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  function toggleMenu() {
    if (open) {
      setMenu(null);
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    const t = trigger.getBoundingClientRect();
    // Right-align with the nav's sign-in / download group, nudged slightly left.
    const group = trigger.closest<HTMLElement>(".sn-rg, .rg") ?? trigger;
    const g = group.getBoundingClientRect();
    const NUDGE_LEFT = 20;
    setMenu({
      top: t.bottom + 10,
      right: Math.max(8, window.innerWidth - g.right + NUDGE_LEFT),
      theme: themeFor(trigger),
    });
  }

  async function handleSignIn() {
    setFailed(false);
    setBusy(true);
    const ok = await startGoogleSignIn();
    setFailed(!ok);
    setBusy(false);
  }

  async function handleSignOut() {
    setMenu(null);
    try {
      await signOutUser();
    } catch {
      // Sign-out rarely fails; nothing user-actionable to show.
    }
  }

  if (loading) {
    // Reserve the space so the nav doesn't jump once auth resolves.
    return (
      <span className={`${buttonClassName} na-btn`} aria-hidden="true" style={{ visibility: "hidden" }}>
        <span className="na-g" />
        Google
      </span>
    );
  }

  if (!user || user.isAnonymous) {
    return (
      <button
        type="button"
        className={`${buttonClassName} na-btn`}
        onClick={handleSignIn}
        disabled={busy}
        aria-label="Sign in with Google"
        title={failed ? "Google sign-in failed. Please try again." : undefined}
      >
        <GoogleLogo />
        Google
      </button>
    );
  }

  const fullName = user.displayName?.trim() || user.email?.split("@")[0] || "Account";
  const firstName = fullName.split(" ")[0];

  return (
    <div ref={wrapRef} className="na-acct">
      <button
        ref={triggerRef}
        type="button"
        className={`${buttonClassName} na-btn na-acct-btn`}
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Avatar src={user.photoURL} name={fullName} />
        <span className="na-acct-name">{firstName}</span>
      </button>

      {menu &&
        createPortal(
          <div
            ref={menuRef}
            className="na-menu"
            data-theme={menu.theme}
            role="menu"
            aria-label="Account"
            style={{ top: menu.top, right: menu.right }}
          >
            <button type="button" role="menuitem" className="na-menu-item" onClick={handleSignOut}>
              <LogOut aria-hidden="true" />
              Sign out
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
}
