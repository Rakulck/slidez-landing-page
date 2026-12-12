"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import StylistToolHeroSection from "@/components/features/ai-stylist/StylistToolHeroSection";
import StylistSections from "@/components/sections/StylistSections";
import { TRYON_PHOTO_KEY } from "@/lib/explore-looks";
import {
  AI_STYLIST_EXAMPLE,
  AI_STYLIST_FAQS,
  AI_STYLIST_RELATED,
  AI_STYLIST_STEPS,
  AI_STYLIST_WAYS_TO_START,
  type AiStylistFaq,
} from "@/lib/ai-stylist-content";

/* ── Data ─────────────────────────────────────────────────────── */

const CHIPS = ["Dinner date", "Office casual", "Weekend layers"];

const PROMPTS = ["What are you dressing for?"];

const OUTFIT_GENERATOR_HREF = "/ai-outfit-generator";

/** Wraps each named phrase of an FAQ answer in a link. */
function renderAnswer({ text, links = [] }: AiStylistFaq): ReactNode {
  let parts: (string | ReactElement)[] = [text];
  for (const { phrase, href } of links) {
    parts = parts.flatMap((part) => {
      if (typeof part !== "string") return [part];
      const [before, ...rest] = part.split(phrase);
      if (!rest.length) return [part];
      return [
        before,
        <a key={phrase} href={href} style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
          {phrase}
        </a>,
        rest.join(phrase),
      ];
    });
  }
  return <>{parts}</>;
}

const FAQS = AI_STYLIST_FAQS.map((f) => ({ q: f.q, a: renderAnswer(f) }));

/* ── Component ───────────────────────────────────────────────── */

export default function AiStylistTemplate() {
  const heroRef = useRef<HTMLHeadingElement>(null);

  // A look screen (/explore/[id]) links here with ?prompt=…&g=w|m, plus &photo=1 when
  // the visitor's own photo is waiting in sessionStorage.
  const [handoff, setHandoff] = useState<{ prompt: string; gender?: "Women" | "Men"; photo?: string }>();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prompt = params.get("prompt")?.trim().slice(0, 300);
    if (!prompt) return;
    const g = params.get("g");
    let photo: string | undefined;
    if (params.get("photo") === "1") {
      try {
        const stored = sessionStorage.getItem(TRYON_PHOTO_KEY);
        if (stored?.startsWith("data:image/")) photo = stored;
      } catch {
        /* storage unavailable */
      }
    }
    setHandoff({ prompt, gender: g === "m" ? "Men" : g === "w" ? "Women" : undefined, photo });
  }, []);

  return (
    <main className="overflow-clip">
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────── */}
      <StylistToolHeroSection
        ariaLabel="AI Stylist"
        title="What Is an AI Stylist?"
        copyBottomLeft
        subtitle="An AI stylist suggests outfits based on your plans, style, or a look you love. Slidez builds a complete outfit with pieces you can shop from real brands."
        titleRef={heroRef}
        submitLabel="Create an Outfit"
        chips={CHIPS}
        prompts={PROMPTS}
        externalPrompt={handoff?.prompt}
        externalPromptKey={handoff ? 1 : 0}
        externalGender={handoff?.gender}
        externalPhoto={handoff?.photo}
      />

      {/* ── Content below the hero ── */}
      <section data-nav-theme="light-bg" className="relative z-20 -mt-10 rounded-t-[2.5rem] overflow-clip bg-white">
        <StylistSections
          features={{
            eyebrow: "Ways to start",
            title: "Start With an Idea or a Look You Love",
            items: AI_STYLIST_WAYS_TO_START,
          }}
          how={{ eyebrow: "Step by step", title: "How AI Styling Works", steps: AI_STYLIST_STEPS }}
          example={{
            eyebrow: "Example",
            title: "How Slidez Styles a Dinner Outfit",
            promptLabel: "Prompt",
            prompt: AI_STYLIST_EXAMPLE.prompt,
            outfitLabel: "The outfit",
            pieces: AI_STYLIST_EXAMPLE.pieces,
            whyLabel: "Why it works",
            why: AI_STYLIST_EXAMPLE.why,
            ctaLabel: "Create an Outfit",
            ctaHref: OUTFIT_GENERATOR_HREF,
          }}
          cta={{
            eyebrow: "Try it",
            title: "Get Styled for\nYour Next Plan",
            large: true,
            lead: "Tell Slidez what you’re dressing for and get a complete look with pieces you can shop.",
            label: "Create an Outfit",
            href: OUTFIT_GENERATOR_HREF,
            secondary: { label: "Get the Slidez App", href: "/free-ai-stylist-app" },
            leftImage: "/ai-stylist/look-6.png",
            rightImage: "/ai-stylist/person-hoodie-clean.png",
          }}
          faq={{ eyebrow: "FAQ", title: "Questions About AI Stylists", items: FAQS }}
          related={{ eyebrow: "Keep exploring", title: "Find More Outfit Ideas", items: AI_STYLIST_RELATED }}
        />
      </section>

      <div className="relative z-[65] -mt-10 rounded-t-[2.5rem] overflow-hidden">
        <Footer />
      </div>
    </main>
  );
}
