import LandingShell from "@/components/templates/LandingShell";
import { Steps, Comparison, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE       = "What Is AI Virtual Try-On? How It Works & Why It Matters";
const DESCRIPTION = "AI virtual try-on lets you see how clothes look on your body before buying. Learn how it works, why shoppers use it, and how Slidez makes it free on iOS and Android.";
const CANONICAL   = `${CANONICAL_BASE}/ai-virtual-try-on`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI virtual try-on",
    "virtual try-on",
    "what is virtual try-on",
    "how does virtual try-on work",
    "AI fashion try-on",
    "virtual fitting room",
    "try clothes online",
    "AI stylist",
    "Slidez",
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    siteName: "Slidez",
    images: [{ url: `${ASSETS_BASE_URL}/og-image.png`, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    site: "@slidez_social",
    images: [`${ASSETS_BASE_URL}/og-image.png`],
  },
};

/* ── Schema ───────────────────────────────────────────────────── */

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Use AI Virtual Try-On",
  description: "A step-by-step guide to trying on clothes virtually using AI before you buy.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Upload your photo",
      text: "Take a selfie or use an existing full-body photo. The AI needs a clear image of you to map the garment onto.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Select an item to try on",
      text: "Browse the Slidez catalog, import an item from any shopping site, or save something from Instagram.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "AI fits the garment to your body",
      text: "The AI analyzes your body shape and proportions, then overlays the clothing with realistic draping, fit, and lighting.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "See yourself in the outfit",
      text: "Review how the item looks on you — adjust the look, try alternatives, or combine pieces into a full outfit.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Buy with confidence",
      text: "If you like what you see, buy it. No guessing. No fit surprises. Fewer returns.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is AI virtual try-on?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "AI virtual try-on is technology that lets you see how a clothing item looks on your own body before purchasing. You upload a photo of yourself, select an item, and AI overlays the garment onto your image with realistic fit, proportions, and lighting — so you can make confident buying decisions without visiting a store.",
      },
    },
    {
      "@type": "Question",
      name: "How accurate is AI virtual try-on?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Modern AI virtual try-on is highly accurate for visualizing fit and proportion. It maps garments to your specific body shape and adjusts for draping and fabric behavior. While texture and exact color rendering can vary by item, AI try-on gives you a reliable sense of how something will look before you buy.",
      },
    },
    {
      "@type": "Question",
      name: "Is AI virtual try-on free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes — Slidez AI virtual try-on is free to use on iOS and Android. Download the app, upload a photo, and start trying on clothes immediately at no cost.",
      },
    },
    {
      "@type": "Question",
      name: "Which apps offer AI virtual try-on?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Slidez is an AI stylist and virtual try-on app available free on iOS and Android. It lets you try on clothing, shoes, sunglasses, and accessories on your own photo, and also import items from any shopping site or Instagram.",
      },
    },
    {
      "@type": "Question",
      name: "Does virtual try-on work for all body types?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. AI virtual try-on adapts to your body shape based on your uploaded photo. The AI maps garments to your specific proportions regardless of body type, making it useful for all shoppers.",
      },
    },
    {
      "@type": "Question",
      name: "Can I try on outfits — not just single items?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. With Slidez, you can build and try on full outfits — tops, bottoms, shoes, and accessories together — not just individual items. The AI Stylist feature generates complete outfit suggestions that you can then try on virtually.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "What Is AI Virtual Try-On?", item: CANONICAL },
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: TITLE,
  url: CANONICAL,
  description: DESCRIPTION,
  isPartOf: { "@type": "WebSite", name: "Slidez", url: CANONICAL_BASE },
  publisher: { "@type": "Organization", name: "Slidez" },
};

/* ── Data ─────────────────────────────────────────────────────── */

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload your photo",
    body: "Take a selfie or use an existing full-body photo. The AI needs a clear image to map the garment onto your body accurately.",
  },
  {
    step: "02",
    title: "Select an item to try on",
    body: "Browse the Slidez catalog, import an item from any shopping site, or pull something directly from Instagram.",
  },
  {
    step: "03",
    title: "AI fits the garment to you",
    body: "The AI analyzes your body shape and proportions, then overlays the clothing with realistic draping, fit, and lighting specific to you.",
  },
  {
    step: "04",
    title: "See yourself in the outfit",
    body: "Review how the item looks on you. Try alternatives, mix pieces, or build a complete outfit — all before spending anything.",
  },
  {
    step: "05",
    title: "Buy with confidence",
    body: "If it looks right, buy it. No guessing, no fit surprises, fewer returns.",
  },
];

const COMPARISON = [
  { feature: "See fit before buying",        traditional: false, aiTryOn: true  },
  { feature: "Try unlimited items for free", traditional: false, aiTryOn: true  },
  { feature: "Shop from home",               traditional: false, aiTryOn: true  },
  { feature: "No returns from bad fit",      traditional: false, aiTryOn: true  },
  { feature: "Available 24/7",               traditional: false, aiTryOn: true  },
  { feature: "Try on full outfits",          traditional: false, aiTryOn: true  },
  { feature: "Import from any website",      traditional: false, aiTryOn: true  },
];

const FAQS = [
  {
    q: "What is AI virtual try-on?",
    a: "AI virtual try-on is technology that lets you see how a clothing item looks on your own body before purchasing. You upload a photo of yourself, select an item, and AI overlays the garment onto your image with realistic fit, proportions, and lighting — so you can make confident buying decisions without visiting a store.",
  },
  {
    q: "How accurate is AI virtual try-on?",
    a: "Modern AI virtual try-on is highly accurate for visualizing fit and proportion. It maps garments to your specific body shape and adjusts for draping and fabric behavior. While texture and exact color rendering can vary by item, AI try-on gives you a reliable sense of how something will look before you buy.",
  },
  {
    q: "Is AI virtual try-on free?",
    a: "Yes — Slidez AI virtual try-on is free to use on iOS and Android. Download the app, upload a photo, and start trying on clothes immediately at no cost.",
  },
  {
    q: "Does virtual try-on work for all body types?",
    a: "Yes. AI virtual try-on adapts to your body shape based on your uploaded photo. The AI maps garments to your specific proportions regardless of body type, making it useful for all shoppers.",
  },
  {
    q: "Can I try on full outfits — not just single items?",
    a: "Yes. With Slidez, you can build and try on full outfits — tops, bottoms, shoes, and accessories together. The AI Stylist generates complete outfit suggestions that you can then try on virtually.",
  },
  {
    q: "Which apps offer AI virtual try-on?",
    a: "Slidez is an AI stylist and virtual try-on app available free on iOS and Android. It lets you try on clothing, shoes, sunglasses, and accessories on your own photo, and also import items from any shopping site or Instagram.",
  },
];

const RELATED = [
  { label: "Outfit Ideas",            href: "/outfit-ideas",            desc: "AI-generated outfit ideas for any occasion." },
  { label: "Date Night Outfit Ideas", href: "/date-night-outfit-ideas", desc: "Find the perfect date night look." },
  { label: "What to Wear",            href: "/what-to-wear",            desc: "Let AI decide what you should wear today." },
  { label: "Winter Outfit Ideas",     href: "/winter-outfit-ideas",     desc: "Cozy, layered looks for cold weather." },
];

/* ── Page ─────────────────────────────────────────────────────── */

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "AI virtual try-on",
          title: "What Is AI Virtual Try-On?",
          subtitle: "AI virtual try-on lets you see how a clothing item looks on your body before buying. Upload a photo, pick an item, and AI overlays it with realistic fit and proportions.",
          submitLabel: "Try it on",
        }}
      >
        <div className="ais sx">
          <section className="what">
            <p className="fi">Virtual Try-On</p>
            <div className="cols three">
              <p>Traditional online shopping forces you to guess. You see a model wearing a garment, hope it looks the same on you, buy it, and often return it. AI virtual try-on removes the guesswork. Upload your own photo, select any item from a dress to a pair of sneakers, and the AI shows you exactly how it looks on your body.</p>
              <p>U.S. retailers expected <b>19.3% of online sales</b> to be returned in 2025, across all categories (<a href="https://nrf.com/research/2025-retail-returns-landscape">National Retail Federation and Happy Returns, 2025</a>). Virtual try-on takes some of the guesswork out of one part of that decision: you can see how a piece looks on you before you buy it.</p>
              <p>Slidez is a free AI virtual try-on app for iOS and Android. It combines virtual try-on with an AI stylist so you can generate full outfit ideas and try them on, all in one place.</p>
            </div>
          </section>

          <Steps eyebrow="Step by Step" title="How AI Virtual Try-On Works" steps={HOW_IT_WORKS} />

          <Comparison
            eyebrow="Comparison"
            title="AI Virtual Try-On vs. Traditional Shopping"
            lead="Buying clothes online without virtual try-on is a guessing game. Here is the difference."
            caption="AI virtual try-on compared with traditional online shopping"
            aiLabel="AI Virtual Try-On"
            otherLabel="Traditional Shopping"
            rows={COMPARISON.map((c) => ({ feature: c.feature, ai: c.aiTryOn, other: c.traditional }))}
          />

          <Cta
            large
            eyebrow="Try It Free"
            title="Try On Clothes With Slidez"
            lead="Slidez is a free AI virtual try-on app for iOS and Android. Upload your photo, pick any item, and see how it looks on you — before you buy."
            label="Download Slidez — Free"
            href="/download"
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="FAQ"
            title="AI Virtual Try-On — Frequently Asked Questions"
            items={FAQS}
          />

          <LinkRow eyebrow="Keep Exploring" title="Related Pages" items={RELATED} />
        </div>
      </LandingShell>
    </>
  );
}
