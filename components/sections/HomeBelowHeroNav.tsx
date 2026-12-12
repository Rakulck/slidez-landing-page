"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/sections/Navbar";

/**
 * Desktop home page: the hero's own nav scrolls away with the hero, so below it
 * (FAQ, CTA, footer) the shared nav takes over. Narrow widths don't need this —
 * the hero's nav is fixed there.
 */
export default function HomeBelowHeroNav() {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const hero = document.querySelector(".pg");
      if (!hero) return;
      setPastHero(hero.getBoundingClientRect().bottom < window.innerHeight - 90);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Kept mounted while hidden so it already knows the scroll direction when it appears.
  return (
    <div className={pastHero ? "hidden min-[901px]:block" : "hidden"}>
      <Navbar />
    </div>
  );
}
