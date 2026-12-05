import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Hero from "@/components/sections/Hero";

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
      <div className="relative z-10">
        <Hero />
      </div>

      <div className="relative z-20 overflow-hidden">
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
