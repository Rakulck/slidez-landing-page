"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BROWSE_HREF, EXPLORE_FEED_ENABLED } from "@/lib/features";

// Occasion shortcuts into Explore. Only rendered where the /explore feed is on.
const OCCASION_LINKS = [
  { label: "Work", href: "/explore?o=Work" },
  { label: "Date Night", href: "/explore?o=Date+Night" },
  { label: "Weekend", href: "/explore?o=Weekend" },
  { label: "Travel", href: "/explore?o=Travel" },
  { label: "Winter", href: "/explore?q=winter+outfits" },
];

export default function ExploreOutfitIdeas() {
  return (
    <section
      id="explore-outfit-ideas"
      data-nav-theme="light-bg"
      aria-labelledby="explore-outfit-ideas-h"
      className="bg-[#ffffff] py-24 px-6 border-t border-black/[0.06]"
    >
      <div className="max-w-2xl mx-auto text-center">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="type-eyebrow mb-4"
        >
          Explore
        </motion.p>
        <motion.h2
          id="explore-outfit-ideas-h"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="type-display text-4xl md:text-5xl text-[#0a0a0a] leading-[1.06] mb-5 text-balance"
        >
          Outfit Inspiration for Every Occasion
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-[#6b6b6b] text-[17px] leading-[26px] mb-10 text-pretty"
        >
          Browse looks for work, date nights, and weekends. Pick one you love
          and Slidez will find pieces to build your own version.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="flex justify-center"
        >
          <Link
            href={BROWSE_HREF}
            className="flex items-center gap-2 px-8 py-3.5 bg-black text-white text-sm font-medium tracking-[-0.1px] rounded-full hover:bg-[#111]
              shadow-[0_2px_16px_rgba(0,0,0,0.2),0_1px_4px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.08)]
              hover:shadow-[0_4px_24px_rgba(0,0,0,0.28),0_2px_8px_rgba(0,0,0,0.12)]
              hover:scale-[1.05] hover:-translate-y-px
              active:scale-[0.97]
              transition-all duration-200"
          >
            Explore Outfit Ideas
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
        {EXPLORE_FEED_ENABLED && (
          <nav aria-label="Explore by occasion" className="mt-8">
            <ul className="flex flex-wrap justify-center gap-2.5">
              {OCCASION_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block px-4 py-2 text-sm font-medium text-[#6b6b6b] border border-black/10 rounded-full hover:text-black hover:border-black/30 transition-colors duration-200"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </section>
  );
}
