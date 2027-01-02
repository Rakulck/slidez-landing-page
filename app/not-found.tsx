import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import { BROWSE_HREF, BROWSE_LABEL } from "@/lib/features";

export const metadata: Metadata = {
  title: "Page not found | Slidez",
  // the root layout asks for indexing; a missing page must not
  robots: { index: false, follow: true },
};

const BUTTON =
  "inline-flex h-14 items-center justify-center rounded-full px-8 text-[15px] font-medium transition-colors duration-200";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main data-nav-theme="light-bg" className="bg-white text-[#0a0a0a]">
        <section className="mx-auto flex h-svh min-h-[640px] max-w-[1360px] flex-col px-5 pb-8 pt-20 md:px-10 md:pb-12">
          {/* the hero's masthead treatment: one Bodoni word, the figure standing in front of it */}
          <div aria-hidden="true" className="relative min-h-0 flex-1">
            <p
              className="type-display absolute inset-x-0 top-[12%] select-none text-center text-[clamp(160px,min(46vw,56svh),500px)] leading-[0.82] tracking-[-0.03em] text-[#e8e8e8]"
              style={{ fontVariationSettings: '"opsz" 96' }}
            >
              404
            </p>
            <Image
              src="/hero-carousel/onboarding_ai_stylist_model_hero.webp"
              alt=""
              width={840}
              height={1300}
              sizes="(max-width: 767px) 80vw, 440px"
              loading="eager"
              fetchPriority="high"
              className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2"
            />
          </div>

          <div className="flex flex-col gap-6 border-t border-black/10 pt-6 md:flex-row md:items-end md:justify-between md:pt-8">
            <div>
              <h1 className="type-display text-[clamp(32px,8.7vw,56px)] leading-[1.06] text-balance">
                <span className="sr-only">Error 404. </span>
                This look isn&rsquo;t here.
              </h1>
              <p className="mt-3 max-w-md text-[17px] leading-[26px] text-[#555555] text-pretty">
                The page you asked for has moved, or never existed.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/" className={`${BUTTON} bg-[#0a0a0a] text-white hover:bg-[#2a2a2a]`}>
                Back to home
              </Link>
              <Link href={BROWSE_HREF} className={`${BUTTON} border border-black/15 hover:border-black/40`}>
                {BROWSE_LABEL === "Explore" ? "Explore outfits" : "See outfit ideas"}
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
