"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { trackDownloadClick, trackExtensionClick } from "@/lib/gtag";

const goals = [
  { label: "Look great at work", href: "/office-outfit-ideas" },
  { label: "Dress for any occasion", href: "/outfit-ideas" },
  { label: "Find my personal style", href: "/ai-stylist" },
  { label: "Stop second-guessing outfits", href: "/what-to-wear" },
  { label: "Shop smarter, return less", href: "/ai-virtual-try-on" },
];

export default function CTA() {
  return (
    <section data-nav-theme="light-bg" className="relative bg-[#ffffff] py-28 px-6 border-t border-black/[0.06] overflow-hidden">
      {/* Decorative background rings */}
      <div aria-hidden className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full border border-black/[0.04]" />
        <div className="absolute w-[400px] h-[400px] rounded-full border border-black/[0.05]" />
        <div className="absolute w-[200px] h-[200px] rounded-full border border-black/[0.06]" />
      </div>
      <div className="max-w-3xl mx-auto text-center relative z-10">
        {/* Headline */}
        <motion.h2
          data-reveal
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="type-display text-[clamp(32px,8.7vw,36px)] md:text-6xl text-[#0a0a0a] leading-[1.06] mb-5"
        >
          Never be stressed
          <br />
          getting dressed again.
        </motion.h2>

        <motion.p
          data-reveal
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-[#6b6b6b] text-[17px] leading-[26px] mb-12 text-pretty"
        >
          The outfit that makes you walk different. One prompt away.
        </motion.p>

        {/* Style goal pills */}
        <motion.div
          data-reveal
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-12"
        >
          {goals.map((goal) => (
            <a
              key={goal.label}
              href={goal.href}
              className="px-5 py-2.5 rounded-full border border-black/10 text-[#6b6b6b] text-sm font-medium hover:border-black/30 hover:text-black
                hover:scale-[1.04] hover:-translate-y-px
                active:scale-[0.97]
                transition-all duration-200 cursor-pointer"
            >
              {goal.label}
            </a>
          ))}
        </motion.div>

        {/* Main CTA */}
        <motion.div
          data-reveal
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <a
            href="/download"
            onClick={trackDownloadClick}
            className="flex items-center gap-2 px-8 py-3.5 bg-black text-white text-sm font-medium tracking-[-0.1px] rounded-full hover:bg-[#111]
              shadow-[0_2px_16px_rgba(0,0,0,0.2),0_1px_4px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.08)]
              hover:shadow-[0_4px_24px_rgba(0,0,0,0.28),0_2px_8px_rgba(0,0,0,0.12)]
              hover:scale-[1.05] hover:-translate-y-px
              active:scale-[0.97]
              transition-all duration-200 cursor-pointer"
          >
            Download App
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="https://chromewebstore.google.com/detail/kdcmgmfnnheiegkakcbkdolehlgdlaak?utm_source=item-share-cb"
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackExtensionClick}
            className="flex items-center gap-2 px-8 py-3.5 border border-black/15 text-[#6b6b6b] text-sm font-medium rounded-full hover:border-black/30 hover:text-black
              hover:scale-[1.04] hover:-translate-y-px
              active:scale-[0.97]
              transition-all duration-200 cursor-pointer"
          >
            Add to Chrome
          </a>
        </motion.div>
      </div>
    </section>
  );
}

