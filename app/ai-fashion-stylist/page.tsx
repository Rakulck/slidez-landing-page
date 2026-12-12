import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import StylistToolHeroSection, { StylistToolSection } from "@/components/features/ai-stylist/StylistToolHeroSection";
import StylistSections from "@/components/sections/StylistSections";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE       = "AI Fashion Stylist: Create Perfect Outfits Instantly";
const DESCRIPTION = "Discover your personal AI fashion stylist. Generate outfits, try styles virtually, and plan looks using your wardrobe in seconds.";
const CANONICAL   = `${CANONICAL_BASE}/ai-fashion-stylist`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ai fashion stylist",
    "ai stylist",
    "ai outfit generator",
    "virtual stylist app",
    "ai clothing app",
    "personal stylist app",
    "ai outfit planner",
    "fashion ai app",
    "ai style assistant",
    "outfit maker app",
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
  name: "How to Use an AI Fashion Stylist",
  description: "How to create outfits and style your wardrobe using an AI fashion stylist app.",
  step: [
    { "@type": "HowToStep", position: 1, name: "Describe your occasion or style goal", text: "Tell the AI fashion stylist what you need — a date night look, an office outfit, a party vibe, or build around a specific piece you already own." },
    { "@type": "HowToStep", position: 2, name: "AI builds a complete outfit", text: "The AI outfit generator creates a full coordinated look: top, bottom, shoes, and accessories — matched for style, proportion, and occasion." },
    { "@type": "HowToStep", position: 3, name: "Refine and personalise", text: "Swap pieces, adjust the vibe, or ask for alternatives. Your AI style assistant adapts until the outfit feels right." },
    { "@type": "HowToStep", position: 4, name: "Try on virtually and shop", text: "Use Slidez virtual try-on to see the outfit on your own photo before buying a single item." },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI fashion stylist?",
      acceptedAnswer: { "@type": "Answer", text: "An AI fashion stylist is a digital tool that uses artificial intelligence to generate personalised outfit recommendations based on your occasion, vibe, or existing wardrobe. Unlike a traditional personal stylist app, an AI fashion stylist is available 24/7 and gives you a complete look — top, bottom, shoes, and accessories — in seconds. Slidez is an AI fashion stylist available free on iOS and Android." },
    },
    {
      "@type": "Question",
      name: "How does an AI fashion stylist work?",
      acceptedAnswer: { "@type": "Answer", text: "An AI fashion stylist works by analysing your text prompt — occasion, vibe, or a specific item — and using machine learning trained on fashion data to generate coordinated outfit suggestions. Slidez goes further by letting you try on outfits virtually using your own photo, so you can see exactly how each look will appear before buying." },
    },
    {
      "@type": "Question",
      name: "Can an AI stylist create outfits using my existing wardrobe?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez's AI outfit planner can style full looks around pieces you already own. Simply describe a clothing item you want to build around — a leather jacket, a pair of white trainers, or a floral dress — and the AI clothing app will suggest what to pair it with for any occasion." },
    },
    {
      "@type": "Question",
      name: "Does an AI fashion stylist consider my body type and preferences?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez lets you upload your own photo and choose a model that reflects your look, so outfit suggestions are displayed on a representation that matches you. The AI style assistant also adapts to your stated vibe, occasion, and preferences with each new prompt." },
    },
    {
      "@type": "Question",
      name: "Can an AI stylist show how clothes look on me before I choose?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez includes a built-in virtual try-on feature. Once the AI fashion stylist generates an outfit, upload your photo and see exactly how the clothes look on you — before spending anything." },
    },
    {
      "@type": "Question",
      name: "Are AI fashion stylist apps free to use?",
      acceptedAnswer: { "@type": "Answer", text: "Slidez is free to download and use on iOS and Android. The AI outfit generator, virtual stylist app features, and virtual try-on are all available at no cost. No subscription required." },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Fashion Stylist", item: CANONICAL },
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

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Slidez AI Fashion Stylist",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Data ─────────────────────────────────────────────────────── */

const SAMPLE_LOOKS = [
  { src: "/outfits/restaurant-dinner.jpeg", alt: "Date night outfit by Slidez AI fashion stylist" },
  { src: "/outfits/winter-office.jpeg",     alt: "Office outfit by Slidez AI fashion stylist" },
  { src: "/outfits/party-look.jpeg",        alt: "Party outfit by Slidez AI fashion stylist" },
  { src: "/outfits/beach-look.jpeg",        alt: "Casual outfit by Slidez AI fashion stylist" },
];

const HOW_IT_WORKS = [
  { title: "Describe your occasion or style goal", body: "Tell the AI fashion stylist what you need — a date night, an office day, a party look, or build around a piece you already own like a leather jacket or white sneakers." },
  { title: "AI generates a complete, coordinated outfit", body: "The AI outfit generator creates a full look: top, bottom, shoes, and accessories — all matched for colour, proportion, and the occasion you described." },
  { title: "Refine with your AI style assistant", body: "Ask for alternatives, swap individual pieces, or adjust the vibe. Your personal stylist app adapts to your feedback until the look feels right." },
  { title: "Try it on virtually and shop with confidence", body: "Upload your photo and see the outfit on you using Slidez virtual try-on before committing to any purchase." },
];

const BENEFITS = [
  { title: "Instant outfit ideas", body: "Get a complete look in seconds — no endless scrolling, no guessing. Faster than any fashion ai app or outfit maker app." },
  { title: "Coordinated head-to-toe", body: "Every suggestion is a complete outfit — top, bottom, shoes, accessories — matched for colour and proportion." },
  { title: "Occasion-ready", body: "Casual, office, date night, party, winter — your AI style assistant covers every dress code and context." },
  { title: "Works from your wardrobe", body: "Describe pieces you already own and the ai clothing app builds complete looks around them." },
  { title: "Virtual try-on included", body: "See outfits on your own photo before buying. The virtual stylist app removes all the guesswork." },
  { title: "Always available", body: "Your personal stylist app is available 24/7 — style your look at any time, from anywhere." },
];

const RELATED = [
  { label: "Free AI Stylist App",   href: "/free-ai-stylist-app",   desc: "Try the free AI stylist app on iOS and Android." },
  { label: "AI Virtual Try-On",     href: "/ai-virtual-try-on",     desc: "See how clothes look on you before buying." },
  { label: "Outfit Ideas",          href: "/outfit-ideas",          desc: "Browse AI outfit ideas for any occasion." },
  { label: "What to Wear",          href: "/what-to-wear",          desc: "Not sure what to wear? Let AI decide." },
];

const RECOMMENDED_READING = [
  { label: "What is an AI Fashion Stylist?", href: "/blog/what-is-ai-fashion-stylist", desc: "Learn how AI is changing the way we dress and plan outfits." },
  { label: "Best AI Stylist Apps in 2026", href: "/blog/best-ai-stylist-apps-2026", desc: "Compare the top AI styling apps available today." },
  { label: "Virtual Try-On vs Online Shopping", href: "/blog/virtual-try-on-vs-online-shopping", desc: "Why trying on clothes virtually is the future of fashion." },
  { label: "AI vs Human Stylist", href: "/blog/ai-stylist-vs-human-stylist", desc: "Which one is right for your wardrobe and budget?" },
];

const FAQS = [
  { q: "What is an AI fashion stylist?", a: "An AI fashion stylist is a digital tool that uses artificial intelligence to generate personalised outfit recommendations based on your occasion, vibe, or existing wardrobe. Unlike a traditional personal stylist app, an AI fashion stylist is available 24/7 and gives you a complete look — top, bottom, shoes, and accessories — in seconds. Slidez is an AI fashion stylist available free on iOS and Android." },
  { q: "How does an AI fashion stylist work?", a: "An AI fashion stylist works by analysing your text prompt — occasion, vibe, or a specific item — and using machine learning trained on fashion data to generate coordinated outfit suggestions. Slidez goes further by letting you try on outfits virtually using your own photo, so you can see exactly how each look will appear before buying." },
  { q: "Can an AI stylist create outfits using my existing wardrobe?", a: "Yes. Slidez's AI outfit planner can style full looks around pieces you already own. Simply describe a clothing item you want to build around — a leather jacket, a pair of white trainers, or a floral dress — and the AI clothing app will suggest what to pair it with for any occasion." },
  { q: "Does an AI fashion stylist consider my body type and preferences?", a: "Yes. Slidez lets you upload your own photo and choose a model that reflects your look, so outfit suggestions are displayed on a representation that matches you. The AI style assistant also adapts to your stated vibe, occasion, and preferences with each new prompt." },
  { q: "Can an AI stylist show how clothes look on me before I choose?", a: "Yes. Slidez includes a built-in virtual try-on feature. Once the AI fashion stylist generates an outfit, upload your photo and see exactly how the clothes look on you — before spending anything." },
  { q: "Are AI fashion stylist apps free to use?", a: "Slidez is free to download and use on iOS and Android. The AI outfit generator, virtual stylist app features, and virtual try-on are all available at no cost. No subscription required." },
];

/* ── Page ─────────────────────────────────────────────────────── */

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <main className="overflow-clip">
        <Navbar />

        <StylistToolHeroSection
          ariaLabel="AI fashion stylist"
          title="AI Fashion Stylist"
          subtitle={
            <>
              Your personal AI stylist and AI outfit generator — describe your vibe, occasion, or a single item and get a complete look instantly.
              The virtual stylist app that works from your wardrobe, free on iOS and Android.
            </>
          }
          submitLabel="Style me"
          chips={["Casual", "Office", "Date Night", "Winter", "Party", "Vacation"]}
        />

        {/* ── Tired of Guessing ─────────────────────────────── */}
        <section data-nav-theme="light-bg" className="relative z-20 -mt-10 rounded-t-[2.5rem] overflow-clip bg-white">
          <StylistSections
            features={{
              eyebrow: "The problem",
              title: "Tired of Buying Clothes That Don\u2019t Suit You? Let an AI Fashion Stylist Help",
              lead: "Most people buy clothes that never get worn. An AI fashion stylist fixes that — generating complete, coordinated looks you\u2019ll actually wear, before you spend a cent.",
              media: (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SAMPLE_LOOKS.map(({ src, alt }) => (
                    <div key={src} className="aspect-[3/4] relative rounded-2xl overflow-hidden bg-[#f4f3f0]">
                      <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width: 640px) 50vw, 25vw" />
                    </div>
                  ))}
                </div>
              ),
              items: BENEFITS,
            }}
          />
        </section>

        {/* ── Create Your Own Style ─────────────────────────── */}
        <section data-nav-theme="dark-bg" className="relative z-30 -mt-10 rounded-t-[2.5rem] overflow-hidden bg-[#080808] py-24 px-6">
          <div aria-hidden className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none" style={{ background: "radial-gradient(ellipse at center, rgba(192,192,192,0.05) 0%, transparent 70%)" }} />
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/30 mb-6">AI Stylist</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
              Create Your Own Style With AI
            </h2>
            <p className="text-white/40 text-base mb-10 max-w-md mx-auto">
              Type anything — occasion, vibe, or a single item you want to build around.
            </p>
            <StylistToolSection
              submitLabel="Style me"
              chips={["Casual", "Office", "Date Night", "Winter", "Party", "Vacation"]}
              className="w-full max-w-[800px] mx-auto"
            />
          </div>
        </section>

        {/* ── How it works, download, FAQ, links ────────────── */}
        <section data-nav-theme="light-bg" className="relative z-40 -mt-10 rounded-t-[2.5rem] overflow-clip bg-white">
          <StylistSections
            how={{ eyebrow: "How it works", title: "How Slidez\u2019s AI Fashion Stylist Helps", steps: HOW_IT_WORKS }}
            cta={{
              eyebrow: "Virtual try-on",
              title: "Open Slidez AI Stylist",
              lead: "Upload your photo, generate outfits with AI Stylist, and try clothes before buying.",
              label: "Open Slidez AI Stylist",
              href: "https://linkly.link/2FWYm",
              note: "Free on iOS and Android",
              leftImage: "/ai-stylist/look-6.png",
              rightImage: "/ai-stylist/person-hoodie-clean.png",
            }}
            faq={{ eyebrow: "Questions", title: "Frequently Asked", items: FAQS }}
            reading={{ eyebrow: "On the blog", title: "Recommended Reading", items: RECOMMENDED_READING }}
            related={{ eyebrow: "Keep exploring", title: "Related Pages", items: RELATED }}
          />
        </section>

        <div className="relative z-[65] -mt-10 rounded-t-[2.5rem] overflow-hidden">
          <Footer />
        </div>
      </main>
    </>
  );
}
