import LandingShell from "@/components/templates/LandingShell";
import { Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE       = "Try On Clothes from Any Website or Instagram | Slidez";
const DESCRIPTION = "Spot something you like on Instagram or any shopping site, import it into Slidez, and virtually try it on your own photo before buying. Free on iOS and Android.";
const CANONICAL   = `${CANONICAL_BASE}/try-on-from-anywhere`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "try on clothes from Instagram",
    "virtual try on from any website",
    "import clothes and try on",
    "try on before buying",
    "virtual try on app",
    "try clothes online",
    "AI virtual try-on",
    "Slidez import",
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
  name: "How to Try On Clothes from Any Website or Instagram",
  description: "Import any clothing item from Instagram or a shopping site and virtually try it on with Slidez.",
  step: [
    { "@type": "HowToStep", position: 1, name: "Spot something you like", text: "Find an item you want to try on — on Instagram, a shopping site, or anywhere on the web." },
    { "@type": "HowToStep", position: 2, name: "Save or import the image", text: "Screenshot the item or use the Slidez Chrome Extension to import it directly from any website." },
    { "@type": "HowToStep", position: 3, name: "Upload your photo", text: "Open Slidez and upload your photo — a selfie or full-body image works best." },
    { "@type": "HowToStep", position: 4, name: "AI fits the item onto you", text: "Slidez AI overlays the imported garment onto your photo with realistic fit, proportions, and lighting." },
    { "@type": "HowToStep", position: 5, name: "Buy from the original source", text: "If you like how it looks, go back to the original site and buy it. No guessing, no returns from bad fit." },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Can I try on clothes from Instagram before buying?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. With Slidez, you can save any item you see on Instagram and virtually try it on your own photo before purchasing. The AI overlays the garment onto your image with realistic fit and proportions." },
    },
    {
      "@type": "Question",
      name: "Can I try on clothes from any shopping website?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez lets you import clothing items from any website. Use the Slidez Chrome Extension to import directly from a product page, or save a screenshot and upload it in the app." },
    },
    {
      "@type": "Question",
      name: "How do I import clothes into Slidez?",
      acceptedAnswer: { "@type": "Answer", text: "You can import clothes into Slidez by saving a screenshot of the item and uploading it, or by using the Slidez Chrome Extension which lets you import directly from any product page without leaving the site." },
    },
    {
      "@type": "Question",
      name: "Is the Slidez import feature free?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez is free to download on iOS and Android. The import and virtual try-on features are included at no cost." },
    },
    {
      "@type": "Question",
      name: "Does this work for shoes and accessories too?",
      acceptedAnswer: { "@type": "Answer", text: "Yes. Slidez virtual try-on works for clothing, shoes, sunglasses, jewellery, and accessories. Import any item from any source and see how it looks on your photo." },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "Try On from Anywhere", item: CANONICAL },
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
  { step: "01", title: "Spot something you like", body: "Find an item anywhere — Instagram, ASOS, Zara, a brand site, or any online store. If you can see it, you can try it on." },
  { step: "02", title: "Import it into Slidez", body: "Save a screenshot and upload it in the app, or use the Slidez Chrome Extension to import directly from any product page without leaving the site." },
  { step: "03", title: "Upload your photo", body: "Open Slidez and add your photo. A selfie or full-body image gives the AI the best result." },
  { step: "04", title: "AI fits the item onto you", body: "The AI overlays the imported garment onto your photo with realistic fit, draping, proportions, and lighting." },
  { step: "05", title: "Buy from the original source", body: "Like what you see? Go back to the original site and buy. No guessing, no fit surprises, fewer returns." },
];

const SOURCES = [
  { label: "Instagram", desc: "Save any post or story item and try it on before clicking the link in bio." },
  { label: "ASOS / Zara / H&M", desc: "Import directly from product pages using the Chrome Extension." },
  { label: "Amazon Fashion", desc: "Try on before adding to cart. Reduce returns before they happen." },
  { label: "Independent Brands", desc: "Any website, any product image. If you can screenshot it, you can try it on." },
];

const FAQS = [
  { q: "Can I try on clothes from Instagram before buying?", a: "Yes. With Slidez, you can save any item you see on Instagram and virtually try it on your own photo before purchasing. The AI overlays the garment onto your image with realistic fit and proportions." },
  { q: "Can I try on clothes from any shopping website?", a: "Yes. Slidez lets you import clothing items from any website. Use the Slidez Chrome Extension to import directly from a product page, or save a screenshot and upload it in the app." },
  { q: "How do I import clothes into Slidez?", a: "You can import clothes into Slidez by saving a screenshot of the item and uploading it, or by using the Slidez Chrome Extension which lets you import directly from any product page without leaving the site." },
  { q: "Does this work for shoes and accessories too?", a: "Yes. Slidez virtual try-on works for clothing, shoes, sunglasses, jewellery, and accessories. Import any item from any source and see how it looks on your photo." },
  { q: "Is the Slidez import feature free?", a: "Yes. Slidez is free to download on iOS and Android. The import and virtual try-on features are included at no cost." },
];

const RELATED = [
  { label: "AI Virtual Try-On",   href: "/ai-virtual-try-on",      desc: "Learn how AI virtual try-on works." },
  { label: "AI Stylist",          href: "/ai-stylist",              desc: "Generate complete outfits with AI." },
  { label: "Outfit Ideas",        href: "/outfit-ideas",            desc: "Browse AI outfit ideas for any occasion." },
  { label: "What to Wear",        href: "/what-to-wear",            desc: "Let AI decide what you should wear today." },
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
          ariaLabel: "Try on from anywhere",
          title: "Try On from Anywhere",
          subtitle: "Spot something on Instagram or any shopping site. Import it into Slidez and try it on your own photo before you buy.",
          submitLabel: "Try it on",
        }}
      >
        <div className="ais sx">
          <section className="what">
            <p className="fi">Virtual Try-On</p>
            <div className="cols three">
              <p>You are scrolling Instagram, see an outfit on someone, and want to know if it will look as good on you. Until now, the only option was to find the item, buy it, try it on, and hope for the best.</p>
              <p>Slidez changes that. Import any clothing item from any source — Instagram, ASOS, Amazon, a brand site, anywhere — and virtually try it on your own photo in seconds. The AI fits the garment to your body with realistic proportions and lighting.</p>
              <p>The Slidez Chrome Extension makes it even easier — import directly from any product page without leaving the site. Then try it on, decide, and go back to buy. No guessing, no returns.</p>
            </div>
          </section>

          <Steps eyebrow="Step by Step" title="How to Try On from Any Source" steps={HOW_IT_WORKS} />

          <Points
            eyebrow="Sources"
            title="Works with Any Source"
            lead="If you can see it online, you can try it on."
            items={SOURCES.map((s) => ({ title: s.label, body: s.desc }))}
          />

          <Cta
            large
            eyebrow="Try It Free"
            title="Try On Anything, Anywhere"
            lead="Import from Instagram, any shopping site, or anywhere on the web. Try it on your photo. Buy with confidence. Free on iOS and Android."
            label="Download Slidez — Free"
            href="/download"
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="FAQ"
            title="Frequently Asked Questions"
            items={FAQS}
          />

          <LinkRow eyebrow="Keep Exploring" title="Related Pages" items={RELATED} />
        </div>
      </LandingShell>
    </>
  );
}
