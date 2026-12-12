import { NextRequest, NextResponse } from "next/server";

/**
 * Single download entry point for every "Get the app" link on the site.
 *
 * - Android → the Play Store listing for com.Slidez.app.
 *   The Linkly smart link (linkly.link/2FWYm) currently sends Android
 *   to a Play Store *search* page rather than the app listing.
 * - Everything else (iOS, desktop) → the existing Linkly smart link, which
 *   resolves to the App Store listing and keeps its click analytics.
 *
 * Once the Linkly Android rule is corrected in its dashboard this route can
 * be removed and links can point straight at Linkly again.
 */
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.Slidez.app";
const SMART_LINK_URL = "https://linkly.link/2FWYm";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const destination = /android/i.test(ua) ? PLAY_STORE_URL : SMART_LINK_URL;

  const response = NextResponse.redirect(destination, 302);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Vary", "User-Agent");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
