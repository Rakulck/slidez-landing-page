import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";
import HomeBelowHeroNav from "@/components/sections/HomeBelowHeroNav";

const ExploreOutfitIdeas = dynamic(() => import("@/components/sections/ExploreOutfitIdeas"));
const FAQ    = dynamic(() => import("@/components/sections/FAQ"));
const CTA    = dynamic(() => import("@/components/sections/CTA"));
const Footer = dynamic(() => import("@/components/sections/Footer"));

export const metadata: Metadata = {
  alternates: { canonical: "https://www.slidez.social/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
};

export default function Home() {
  return (
    <main className="overflow-x-clip bg-[#ffffff]">
      <HomeBelowHeroNav />

      {/* Narrow widths: the hero holds the fixed nav, so it must stack above the FAQ, CTA and footer. */}
      <div className="relative z-10 max-[1100px]:z-[70]">
        <Hero />
      </div>

      <div className="relative z-20 overflow-hidden">
        <ExploreOutfitIdeas />
        <FAQ />
      </div>

      <div className="relative z-[55] -mt-10 rounded-t-[2.5rem] overflow-hidden">
        <CTA />
      </div>

      <div className="relative z-[65] -mt-10 rounded-t-[2.5rem] overflow-hidden">
        <Footer />
      </div>
    </main>
  );
}
