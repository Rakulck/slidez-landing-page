"use client";

import { useState, useRef } from "react";
import LandingShell from "@/components/templates/LandingShell";
import BrandsStrip from "@/components/sections/BrandsStrip";
import { Block, Steps, Faq } from "@/components/sections/StylistSections";
import { Cards, ToPrompt } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";

/* ── Data ─────────────────────────────────────────────────────── */

const WHAT_TO_WEAR_PROMPTS = [
  "What should I wear on a date night?",
  "What should I wear to the office?",
  "What should I wear to a beach vacation?",
  "What should I wear with black jeans?",
];

// Section 2 — Outfit Ideas You Can Try
const OUTFIT_IDEAS = [
  {
    title: "Date Night Look",
    sub: "Elegant · Confident · Evening-ready",
    prompt:
      "Create a stylish date night outfit that feels elegant and confident. Include clothing pieces, color combinations, footwear, and accessories. The outfit should work for a dinner date or evening outing and feel modern and attractive.",
    img: "/outfits/winter-date.jpeg",
    alt: "Date night outfit look",
  },
  {
    title: "Office Look",
    sub: "Polished · Modern · Work-ready",
    prompt:
      "Create a professional office outfit that looks polished and modern. Include clothing pieces suitable for work environments such as blazers, shirts, trousers, or dresses along with appropriate footwear and accessories.",
    img: "/outfits/winter-office.jpeg",
    alt: "Office outfit look",
  },
  {
    title: "Casual Day Look",
    sub: "Relaxed · Stylish · Comfortable",
    prompt:
      "Create a relaxed casual outfit that is comfortable but still stylish. Include clothing pieces, colors, footwear, and simple accessories suitable for everyday wear such as shopping, coffee runs, or hanging out with friends.",
    img: "/outfits/oversized-white-tee.jpeg",
    alt: "Casual day outfit look",
  },
  {
    title: "Party Look",
    sub: "Bold · Statement · Night out",
    prompt:
      "Create a bold party outfit suitable for a night out. Include statement pieces, trendy clothing combinations, footwear, and accessories that feel energetic, fashionable, and eye-catching.",
    img: "/outfits/party-look.jpeg",
    alt: "Party night out outfit look",
  },
  {
    title: "Winter Look",
    sub: "Cozy · Layered · Fashion-forward",
    prompt:
      "Create a stylish winter outfit that is warm but fashionable. Include layering pieces such as coats, sweaters, scarves, boots, and accessories while keeping the outfit modern and well coordinated.",
    img: "/outfits/winter-look.jpeg",
    alt: "Winter outfit look",
  },
  {
    title: "Beach Look",
    sub: "Breezy · Relaxed · Vacation-ready",
    prompt:
      "Create a relaxed beach outfit perfect for vacation or a beach day. Include lightweight clothing pieces, swimwear or layering options, sandals, sunglasses, and accessories that match a summer beach vibe.",
    img: "/outfits/beach-look.jpeg",
    alt: "Beach vacation outfit look",
  },
];

// Section 3 — How Slidez Helps
const HOW_HELPS = [
  {
    title: "See the outfit on yourself",
    text: "Upload your photo and try outfits instantly.",
  },
  {
    title: "Find ideas faster",
    text: "Get complete looks based on your occasion or style.",
  },
  {
    title: "Try before you buy",
    text: "Experience fashion like a real store.",
  },
];

// Section 5 — Occasion Library
const OCCASIONS = [
  {
    title: "What to wear on a first date",
    prompt:
      "What should I wear on a first date? Create a stylish, confident outfit that feels effortless and attractive for a first impression.",
    img: "/outfits/cocktail-bar.jpeg",
    alt: "What to wear on a first date",
  },
  {
    title: "What to wear to work",
    prompt:
      "What should I wear to work? Create a polished, professional outfit that looks modern and intentional for an office environment.",
    img: "/outfits/winter-office.jpeg",
    alt: "What to wear to work",
  },
  {
    title: "What to wear to brunch",
    prompt:
      "What should I wear to brunch? Create a relaxed but polished outfit that looks great in photos and feels comfortable for a leisurely morning.",
    img: "/outfits/oversized-white-tee.jpeg",
    alt: "What to wear to brunch",
  },
  {
    title: "What to wear on vacation",
    prompt:
      "What should I wear on vacation? Create a stylish travel wardrobe with versatile, lightweight pieces perfect for any destination.",
    img: "/outfits/beach-look.jpeg",
    alt: "What to wear on vacation",
  },
  {
    title: "What to wear to a party",
    prompt:
      "What should I wear to a party? Create a bold, eye-catching outfit for a night out that feels confident, fun, and fashionable.",
    img: "/outfits/nightout-dancing.jpeg",
    alt: "What to wear to a party",
  },
  {
    title: "What to wear in winter",
    prompt:
      "What should I wear in winter? Create a stylish, warm winter outfit with great layering, cozy textures, and a well-coordinated color palette.",
    img: "/outfits/winter-look.jpeg",
    alt: "What to wear in winter",
  },
];

// Section 8 — FAQ
const FAQ_ITEMS = [
  {
    q: "What should I wear today?",
    a: "Think about where you're going — a casual day out, the office, a dinner, or something else. Describe your occasion or vibe above and get a complete outfit instantly. No more staring at your wardrobe.",
  },
  {
    q: "How do I choose an outfit for an occasion?",
    a: "Start with your occasion, then think about the vibe you want — relaxed, polished, bold, or minimal. Slidez helps you put together a complete look that fits the moment, from clothing to shoes and accessories.",
  },
  {
    q: "Can I try outfit ideas before buying?",
    a: "Yes. Slidez includes a virtual try-on feature so you can see how any outfit looks on your actual photo before buying. Download the app on iOS or Android — free to use.",
  },
];

const RELATED = [
  { label: "Outfit Ideas",            href: "/outfit-ideas",            desc: "Browse AI outfit ideas for any style or occasion.", img: "/outfits/rooftop-outfit.jpeg" },
  { label: "Date Night Outfit Ideas", href: "/date-night-outfit-ideas", desc: "Romantic evening looks, even in cold weather.",       img: "/outfits/restaurant-dinner.jpeg" },
  { label: "Office Outfit Ideas",     href: "/office-outfit-ideas",     desc: "Professional winter styles for the modern workplace.", img: "/outfits/winter-office.jpeg" },
  { label: "Winter Outfit Ideas",     href: "/winter-outfit-ideas",     desc: "Cozy layered looks for the colder months.",            img: "/outfits/winter-look.jpeg" },
];

/* ── Component ────────────────────────────────────────────────── */

export default function WhatToWearTemplate() {
  const [externalPrompt, setExternalPrompt] = useState("");
  const [externalPromptKey, setExternalPromptKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const fillPrompt = (prompt: string) => {
    setExternalPrompt(prompt);
    setExternalPromptKey((k) => k + 1);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <LandingShell
      hero={{
        ariaLabel: "What should you wear",
        title: "What should I wear today?",
        subtitle: "Describe the moment. Your stylist pulls a look and tries it on your model — instantly.",
        sectionRef,
        externalPrompt,
        externalPromptKey,
        submitLabel: "Style me",
        prompts: WHAT_TO_WEAR_PROMPTS,
      }}
    >
      <div className="ais sx">
        <Block eyebrow="Style Inspirations" title="Outfit Ideas You Can Try" lead="Explore different looks and create your own.">
          <Cards
            cols={3}
            items={OUTFIT_IDEAS.map(({ title, sub, prompt, img, alt }) => ({
              title,
              sub,
              img,
              alt,
              action: "Get this look",
              onClick: () => fillPrompt(prompt),
            }))}
          />
        </Block>

        <Steps eyebrow="The Experience" title="How Slidez Helps You Decide" steps={HOW_HELPS.map(({ title, text }) => ({ title, body: text }))} />
      </div>

      <BrandsStrip
        title="Styles from brands you love"
        subtitle="Create outfits using products from brands you already shop."
        variant="full"
        theme="light"
      />

      <div className="ais sx">
        <Block eyebrow="Occasion Guide" title="What to Wear For Every Occasion" lead="Start with your occasion and explore a look that fits.">
          <Cards
            cols={3}
            items={OCCASIONS.map(({ title, prompt, img, alt }) => ({ title, img, alt, onClick: () => fillPrompt(prompt) }))}
          />
        </Block>

        <ToPrompt eyebrow="Style Tool" title="Create Your Look" lead="Describe where you’re going or the style you want." label="Find My Outfit" />

        <Block eyebrow="The App" title="Try It With Slidez" lead="Upload your photo, explore outfit ideas, and see what fits your style.">
          <ul className="lks">
            {["Upload your photo", "Create outfit ideas", "Try clothes before buying"].map((point) => (
              <li key={point}>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="ex-cta">
            <a className="btn" href="/download">Open Slidez AI Stylist</a>
          </div>
        </Block>

        <Faq eyebrow="Questions" title="Frequently Asked" items={FAQ_ITEMS} />

        <Block eyebrow="More Style Guides" title="Related Pages">
          <Cards
            items={RELATED.map(({ label, href, desc, img }) => ({ title: label, href, body: desc, img }))}
          />
        </Block>
      </div>
    </LandingShell>
  );
}
