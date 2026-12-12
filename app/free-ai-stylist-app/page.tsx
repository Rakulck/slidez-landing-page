import type { Metadata } from "next";
import Navbar from "@/components/sections/Navbar";
import Footer from "@/components/sections/Footer";
import StylistToolHeroSection from "@/components/features/ai-stylist/StylistToolHeroSection";
import StylistSections from "@/components/sections/StylistSections";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE       = "Free AI Stylist App: Create Outfits Instantly";
const DESCRIPTION = "Try a free AI stylist app to create outfits, plan your wardrobe, and style your looks instantly using your existing clothes.";
const CANONICAL   = `${CANONICAL_BASE}/free-ai-stylist-app`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "free ai stylist app",
    "ai stylist free",
    "free ai outfit generator",
    "virtual stylist app free",
    "free outfit planner app",
    "ai clothing app free",
    "free personal stylist app",
    "ai outfit planner free",
    "fashion ai app free",
    "free style assistant app",
    "outfit maker app free",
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
  name: "How to Use a Free AI Stylist App",
  description: "How to create outfits and style your wardrobe using a free AI stylist app.",
  step: [
    { "@type": "HowToStep", position: 1, name: "Type your occasion or vibe", text: "Tell the AI what you need — a beach vacation, office day, date night, or just a casual look. The more specific, the better the result." },
    { "@type": "HowToStep", position: 2, name: "AI generates a complete outfit", text: "The free AI stylist builds a full look: top, bottom, shoes, and accessories — all matched for colour, proportion, and the occasion." },
    { "@type": "HowToStep", position: 3, name: "Browse and refine", text: "Review the outfit suggestions. Ask for alternatives, adjust the vibe, or swap individual pieces until it feels right." },
    { "@type": "HowToStep", position: 4, name: "Try it on virtually and shop", text: "Use Slidez virtual try-on to see exactly how the outfit looks on your own photo before buying anything." },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a free AI stylist app?",
      acceptedAnswer: { "@type": "Answer", text: "A free AI stylist app is a tool that uses artificial intelligence to generate personalized outfit recommendations at no cost. You describe an occasion, vibe, or a single clothing item, and the AI builds a complete look — top, bottom, shoes, and accessories — matched for colour and style. Slidez is a free AI stylist app available on iOS and Android." },
    },
    {
      "@type": "Question",
      name: "How does a free AI stylist app work?",
      acceptedAnswer: { "@type": "Answer", text: "A free AI outfit generator analyzes your prompt — occasion, vibe, or a specific item — and uses machine learning trained on fashion data to suggest complete, coordinated outfits. Slidez also lets you try on those outfits virtually using your own photo." },
    },
    {
      "@type": "Question",
      name: "Can a free AI stylist app create outfits from my wardrobe?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez can style outfits around pieces you already own. Describe a clothing item you want to build around and the free outfit planner app will suggest what to pair it with for any occasion." },
    },
    {
      "@type": "Question",
      name: "Does a free AI stylist app consider my body type and preferences?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez's free personal stylist app lets you upload your own photo and select a model that reflects your look. The AI uses your occasion and style prompt to tailor outfit recommendations to your stated preferences." },
    },
    {
      "@type": "Question",
      name: "Can I see how outfits look before wearing them?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez includes a built-in virtual try-on feature. Upload your photo, generate an outfit with the free AI stylist, and see exactly how the clothes look on you before buying anything." },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "Free AI Stylist App", item: CANONICAL },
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
  name: "Slidez AI Stylist",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Data ─────────────────────────────────────────────────────── */

const FEATURES = [
  { title: "Generate outfits from a text prompt", body: "Type any occasion, vibe, or item and get a complete, coordinated look in seconds — no browsing required." },
  { title: "Plan your wardrobe with an AI outfit planner", body: "Use the free outfit planner app to organise looks ahead of time for work, weekends, travel, and special events." },
  { title: "Your virtual stylist app for any occasion", body: "From casual coffee dates to office meetings and party nights — this free virtual stylist app covers every dress code." },
  { title: "Try on looks before buying", body: "Upload your photo and see the outfit on you via virtual try-on before spending a cent." },
];

const HOW_IT_WORKS = [
  { title: "Type your occasion, vibe, or a single item", body: "Tell the AI what you need — beach vacation, winter office look, date night, or build around a leather jacket you already own." },
  { title: "AI generates a complete outfit", body: "The free AI outfit generator creates a full look: top, bottom, shoes, and accessories — matched for colour, proportion, and the occasion." },
  { title: "Browse and refine", body: "Ask for alternatives, adjust the vibe, or swap individual pieces until the outfit feels right for you." },
  { title: "Try it on virtually and shop with confidence", body: "See the outfit on your own photo using virtual try-on, then buy only the pieces you love." },
];

const BENEFITS = [
  { title: "Always free", body: "No subscription, no paywall. This is a free personal stylist app with no hidden cost." },
  { title: "Instant results", body: "Get a complete outfit suggestion in seconds — faster than any fashion ai app or personal stylist." },
  { title: "Occasion-ready", body: "Casual, office, date night, party, winter, vacation — the free style assistant app covers every context." },
  { title: "Virtual try-on included", body: "See exactly how outfits look on your photo before buying. No guessing, no returns." },
  { title: "Works from your wardrobe", body: "Describe pieces you already own and the ai clothing app free builds looks around them." },
  { title: "Available 24/7", body: "Your free outfit maker app is always on — style your look at midnight or on the go." },
];

const RELATED = [
  { label: "AI Stylist",          href: "/ai-stylist",            desc: "Learn how AI styling works and what to expect." },
  { label: "AI Virtual Try-On",   href: "/ai-virtual-try-on",     desc: "See how clothes look on you before buying." },
  { label: "Outfit Ideas",        href: "/outfit-ideas",          desc: "Browse AI outfit ideas for any occasion." },
  { label: "What to Wear",        href: "/what-to-wear",          desc: "Not sure what to wear? Let AI decide." },
];

const FAQS = [
  { q: "What is a free AI stylist app?", a: "A free AI stylist app is a tool that uses artificial intelligence to generate personalized outfit recommendations at no cost. You describe an occasion, vibe, or a single clothing item, and the AI builds a complete look — top, bottom, shoes, and accessories — matched for colour and style. Slidez is a free AI stylist app available on iOS and Android." },
  { q: "How does a free AI stylist app work?", a: "A free AI outfit generator analyzes your prompt — occasion, vibe, or a specific item — and uses machine learning trained on fashion data to suggest complete, coordinated outfits. Slidez also lets you try on those outfits virtually using your own photo." },
  { q: "Can a free AI stylist app create outfits from my wardrobe?", a: "Yes. Slidez can style outfits around pieces you already own. Describe a clothing item you want to build around and the free outfit planner app will suggest what to pair it with for any occasion." },
  { q: "Does a free AI stylist app consider my body type and preferences?", a: "Yes. Slidez's free personal stylist app lets you upload your own photo and select a model that reflects your look. The AI uses your occasion and style prompt to tailor outfit recommendations to your stated preferences." },
  { q: "Can I see how outfits look before wearing them?", a: "Yes. Slidez includes a built-in virtual try-on feature. Upload your photo, generate an outfit with the free AI stylist, and see exactly how the clothes look on you before buying anything." },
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
          ariaLabel="Free AI stylist app"
          title="Free AI Stylist App"
          subtitle="Your free AI outfit generator and virtual stylist app — plan outfits, discover looks, and style your wardrobe with a free personal stylist powered by AI."
          submitLabel="Style me"
          chips={["Casual", "Office", "Date Night", "Winter", "Party", "Vacation"]}
        />

        {/* ── Content below the hero ────────────────────────── */}
        <section data-nav-theme="light-bg" className="relative z-20 -mt-10 rounded-t-[2.5rem] overflow-clip bg-white">
          <StylistSections
            features={{ eyebrow: "Features", title: "What You Can Do With a Free AI Stylist App", items: FEATURES }}
            how={{ eyebrow: "Step by step", title: "How Slidez\u2019s Free AI Stylist App Helps", steps: HOW_IT_WORKS }}
            benefits={{
              eyebrow: "Benefits",
              title: "Why Use a Free AI Stylist Instead of Guessing",
              lead: "Stop spending time staring at your wardrobe. A free outfit maker app gives you a complete look in seconds.",
              items: BENEFITS,
            }}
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
