import Link from "next/link";
import Image from "next/image";
import SummarizePageWithAI from "@/components/sections/SummarizePageWithAI";
import { EXPLORE_FEED_ENABLED } from "@/lib/features";

const links = [
  {
    group: "Product",
    items: [
      ...(EXPLORE_FEED_ENABLED ? [{ label: "Explore", href: "/explore" }] : []),
      { label: "AI Stylist", href: "/ai-stylist" },
      { label: "AI Personal Shopper", href: "/ai-personal-shopper" },
      { label: "Outfit Generator", href: "/ai-outfit-generator" },
      { label: "Autumn Outfit Generator", href: "/autumn-outfit-generator" },
      { label: "Travel Outfit Generator", href: "/travel-outfit-generator" },
      { label: "Clothes Recommender", href: "/ai-clothes-recommender" },
      { label: "Virtual Try-On", href: "/ai-virtual-try-on" },
      { label: "Virtual Fitting Room", href: "/virtual-fitting-room" },
      { label: "Try On From Anywhere", href: "/try-on-from-anywhere" },
      { label: "Outfit Ideas", href: "/outfit-ideas" },
      { label: "What to Wear", href: "/what-to-wear" },
      { label: "Blog", href: "/blog" },
      { label: "Chrome Extension", href: "https://chromewebstore.google.com/detail/kdcmgmfnnheiegkakcbkdolehlgdlaak?utm_source=item-share-cb" },
    ],
  },
  {
    group: "Outfit Guides",
    items: [
      { label: "Office Outfit Ideas", href: "/office-outfit-ideas" },
      { label: "Winter Outfit Ideas", href: "/winter-outfit-ideas" },
      { label: "Concert Outfit Ideas", href: "/concert-outfit-ideas" },
      { label: "Black Jeans Outfits", href: "/black-jeans-outfit-ideas" },
      { label: "Date Night Outfits", href: "/date-night-outfit-ideas" },
    ],
  },
  {
    group: "Legal",
    items: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
  {
    group: "Contact",
    items: [
      { label: "info@slidez.social", href: "mailto:info@slidez.social" },
    ],
  },
];

export default function Footer() {
  return (
    <footer data-nav-theme="dark-bg" className="relative bg-[#080808] border-t border-white/[0.06] px-6 pt-16 pb-10 overflow-hidden">
      {/* Background signature logo */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        {/* Faint 6% watermark: a small pre-sized WebP is plenty (the 1.4 MB logo.png was decoded at 1200px).
            Plain alpha, no blend mode: on this near-black footer it looks the same without a blend group. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-bg.webp"
          alt=""
          width={640}
          height={640}
          loading="lazy"
          decoding="async"
          className="w-[90vw] max-w-[1100px] opacity-[0.06]"
          aria-hidden="true"
        />
      </div>

      <div className="relative max-w-6xl mx-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-12 gap-8 lg:gap-12 mb-14">
          {/* Brand column on the left */}
          <div className="col-span-2 sm:col-span-4 md:col-span-4 flex flex-col justify-start">
            <Link href="/" className="flex items-center mb-4">
              <Image
                src="/logo.png"
                alt="Slidez"
                width={48}
                height={48}
                className="h-12 w-12 mix-blend-screen"
              />
            </Link>
            <p className="text-white/30 text-sm leading-relaxed max-w-[260px] mb-6">
              Find outfit combinations for any occasion, styled from real brands.
            </p>
            <SummarizePageWithAI />
          </div>

          {/* Link columns on the right */}
          <div className="col-span-2 sm:col-span-4 md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {links.map(({ group, items }) => (
              <div key={group}>
                <p className="text-white text-xs font-semibold uppercase tracking-widest mb-5">
                  {group}
                </p>
                <ul className="flex flex-col gap-3.5">
                  {items.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="text-white/35 text-sm hover:text-white transition-colors duration-200"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-white/[0.06] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/25 text-sm">
            © {new Date().getFullYear()} Slidez, Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {[
              {
                label: "Instagram",
                href: "https://www.instagram.com/slidez_ai_stylist/",
                icon: (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                ),
              },
              {
                label: "TikTok",
                href: "https://www.tiktok.com/@slidez._",
                icon: (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.17 8.17 0 004.78 1.52V6.75a4.85 4.85 0 01-1.01-.06z" />
                  </svg>
                ),
              },
              {
                label: "X",
                href: "https://x.com/slidez_social",
                icon: (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.736-8.846L1.254 2.25H8.08l4.261 5.638 5.903-5.638zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                ),
              },
              {
                label: "LinkedIn",
                href: "https://www.linkedin.com/company/slidez-social/",
                icon: (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                ),
              },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="text-white/25 hover:text-white transition-colors duration-200"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>

  );
}
