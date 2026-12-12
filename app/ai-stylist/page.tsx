import type { Metadata } from "next";
import AiStylistTemplate from "@/components/templates/AiStylistTemplate";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";
import { AI_STYLIST_FAQS, AI_STYLIST_STEPS } from "@/lib/ai-stylist-content";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE       = "What Is an AI Stylist? How It Works | Slidez";
const DESCRIPTION = "See how an AI stylist builds a complete outfit from your plans or a look you love. Explore outfit ideas and shop pieces from real brands with Slidez.";
const CANONICAL   = `${CANONICAL_BASE}/ai-stylist`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI stylist",
    "what is an AI stylist",
    "how does AI styling work",
    "AI fashion stylist",
    "outfit generator",
    "AI outfit recommendations",
    "personal stylist app",
    "Slidez AI stylist",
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
  name: "How AI Styling Works",
  description: "How Slidez turns your plans or a look you love into a complete, shoppable outfit.",
  step: AI_STYLIST_STEPS.map((step, i) => ({
    "@type": "HowToStep",
    position: i + 1,
    name: step.title,
    text: step.body,
  })),
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: AI_STYLIST_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.text },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "What Is an AI Stylist?", item: CANONICAL },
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

/* ── Page ─────────────────────────────────────────────────────── */

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />

      <AiStylistTemplate />
    </>
  );
}
