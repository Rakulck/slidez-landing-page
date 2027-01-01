import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Split } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE = "AI Clothes Recommender: Find Clothes That Suit Your Style";
const DESCRIPTION =
  "Find clothes that match your style with an AI clothes recommender. Get personalized fashion recommendations and discover new looks before you buy.";
const CANONICAL = `${CANONICAL_BASE}/ai-clothes-recommender`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ai clothes recommender",
    "ai clothing recommendations",
    "ai clothes recommendation",
    "ai clothing recommender",
    "ai fashion recommendations",
    "personalized clothing recommendations",
    "clothing recommendation app",
    "outfit recommendations",
    "fashion recommendation app",
    "personalized fashion recommendations",
    "clothing style recommendations",
    "online clothing recommendations",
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
  name: "How to Use Slidez's AI Clothes Recommender",
  description: "Step-by-step guide to discovering personalized clothing recommendations and complete outfit combinations using AI.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Share your style preference, occasion, or existing item",
      text: "Describe what you need — from a chic casual weekend outfit to a sharp office meeting look, or enter a piece you already own.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI generates personalized clothing recommendations",
      text: "The AI recommendation engine analyzes color theory, proportions, aesthetics, and fashion trends to assemble coordinated garments.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Refine and customize your curated look",
      text: "Explore alternative tops, bottoms, shoes, or accessories until the outfit perfectly matches your taste and vibe.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Virtually try on clothes before buying",
      text: "Upload your photo to preview the recommended clothes on your own body, making online shopping effortless and risk-free.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI clothes recommender?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI clothes recommender is an intelligent digital fashion tool that uses artificial intelligence and machine learning to analyze your style preferences, body proportions, and occasion needs to suggest clothing items and complete outfits that truly suit you.",
      },
    },
    {
      "@type": "Question",
      name: "How does an AI clothes recommender work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI clothes recommender works by evaluating fashion datasets, color harmony rules, garment cuts, and user inputs. When you provide a prompt, style vibe, or occasion, the AI matches complementary tops, bottoms, footwear, and accessories to produce cohesive personalized clothing recommendations.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI recommend clothes based on my personal style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez adapts to your specific aesthetic — whether you prefer minimalist capsule wardrobes, bold streetwear, classic business casual, vintage, or modern chic. It learns from your feedback and saved looks to deliver tailored clothing style recommendations.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI clothes recommender consider my body shape?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez lets you choose diverse representative model profiles or upload your own photo for virtual try-on, ensuring recommended garments flatter your unique silhouette, height, and proportions.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI recommend clothes for different occasions?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Whether you need outfits for a formal wedding, summer vacation, first date, casual coffee run, job interview, or winter holiday party, the AI clothes recommender provides contextual outfit recommendations that fit the dress code.",
      },
    },
    {
      "@type": "Question",
      name: "Can Slidez help me find clothes that match my existing style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. You can describe or upload pieces you already own (like a favorite black blazer or leather boots), and Slidez will suggest complementary items to build fresh, cohesive looks around your current wardrobe.",
      },
    },
    {
      "@type": "Question",
      name: "Can I see how recommended clothes look before buying?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez includes built-in AI Virtual Try-On. Upload a photo of yourself to see the recommended clothes fitted realistically onto your body before you make any online purchase.",
      },
    },
    {
      "@type": "Question",
      name: "Does Slidez offer personalized clothing recommendations?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez offers deeply personalized fashion recommendations by combining occasion context, style cues, color matching, and virtual try-on previews specifically calibrated to your taste.",
      },
    },
    {
      "@type": "Question",
      name: "Is an AI clothes recommender better than traditional online shopping?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Traditional online shopping often leaves you scrolling through thousands of disjointed products with uncertainty about fit and pairing. An AI clothes recommender curates full outfits tailored to you and allows virtual try-on, saving hours of searching and drastically reducing returns.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's AI clothes recommender free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez is 100% free to use on iOS and Android. You can generate unlimited outfit recommendations, explore personalized clothing ideas, and try on looks with zero subscription fees.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Clothes Recommender", item: CANONICAL },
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
  name: "Slidez AI Clothes Recommender",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const PROBLEM_POINTS = [
  {
    title: "Silhouette & Proportion Harmony",
    desc: "Stop buying pieces that look great on a mannequin but don't flatter your frame. Get cuts calibrated to your natural proportions.",
    img: "/inspiration/date-night.jpg",
    badge: "Proportion Matching",
  },
  {
    title: "Personal Taste & Aesthetic Matching",
    desc: "Whether you lean toward minimalist neutrals, street style, or relaxed luxury, the AI creates looks that resonate with your authentic style.",
    img: "/inspiration/street-minimal.jpg",
    badge: "Style Matching",
  },
  {
    title: "Color Theory & Contrast",
    desc: "Harmonize palettes that elevate your complexion and combine top, bottom, and accessory tones seamlessly.",
    img: "/inspiration/summer-casual.jpg",
    badge: "Palette Harmony",
  },
  {
    title: "Existing Wardrobe Integration",
    desc: "Build complete outfits around foundational items you already own instead of buying one-off items that collect dust.",
    img: "/inspiration/winter-street.jpg",
    badge: "Wardrobe Synergy",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Share your style preference or occasion",
    body: "Tell the AI what you're dressing for — a casual weekend brunch, an upscale dinner date, a job interview, or building around your favorite trench coat.",
  },
  {
    step: "02",
    title: "AI curates tailored clothing recommendations",
    body: "Our fashion recommendation algorithms evaluate thousands of garment pairings, color dynamics, and proportion rules to produce coordinated options.",
  },
  {
    step: "03",
    title: "Explore and refine complete outfits",
    body: "Swap individual tops, bottoms, shoes, or outerwear pieces with one click. Adjust the aesthetic from relaxed to formal instantly.",
  },
  {
    step: "04",
    title: "See how it looks on you before buying",
    body: "Upload your photo for instant virtual try-on. Experience true-to-life visualization so you can shop online with absolute certainty.",
  },
];

const FEATURES_GRID = [
  {
    title: "Personalized Fashion Recommendations",
    desc: "Algorithms that understand your unique aesthetic, preferences, and lifestyle to deliver looks you will genuinely love wearing.",
  },
  {
    title: "Instant Full-Outfit Generation",
    desc: "Get head-to-toe coordinated looks including tops, trousers, skirts, outerwear, shoes, and jewelry in under 3 seconds.",
  },
  {
    title: "Built-In AI Virtual Try-On",
    desc: "Preview any recommended piece directly on your own photo to see realistic drape, fit, and proportions before checking out.",
  },
  {
    title: "Style With Clothes You Already Own",
    desc: "Integrate your existing closet. Tell the AI what you have, and it will recommend the missing pieces to complete the look.",
  },
  {
    title: "Multi-Occasion Style Intelligence",
    desc: "From smart casual and corporate office wear to festival streetwear, vacation vibes, and black-tie elegance.",
  },
  {
    title: "100% Free Forever",
    desc: "No hidden subscriptions or paywalls. Access full-featured AI clothing recommendations and virtual try-on at zero cost.",
  },
];

const FAQS_LIST = [
  {
    q: "What is an AI clothes recommender?",
    a: "An AI clothes recommender is an intelligent digital fashion tool that uses artificial intelligence and machine learning to analyze your style preferences, body proportions, and occasion needs to suggest clothing items and complete outfits that truly suit you.",
  },
  {
    q: "How does an AI clothes recommender work?",
    a: "An AI clothes recommender works by evaluating fashion datasets, color harmony rules, garment cuts, and user inputs. When you provide a prompt, style vibe, or occasion, the AI matches complementary tops, bottoms, footwear, and accessories to produce cohesive personalized clothing recommendations.",
  },
  {
    q: "Can AI recommend clothes based on my personal style?",
    a: "Yes. Slidez adapts to your specific aesthetic — whether you prefer minimalist capsule wardrobes, bold streetwear, classic business casual, vintage, or modern chic. It learns from your feedback and saved looks to deliver tailored clothing style recommendations.",
  },
  {
    q: "Can an AI clothes recommender consider my body shape?",
    a: "Yes. Slidez lets you choose diverse representative model profiles or upload your own photo for virtual try-on, ensuring recommended garments flatter your unique silhouette, height, and proportions.",
  },
  {
    q: "Can AI recommend clothes for different occasions?",
    a: "Absolutely. Whether you need outfits for a formal wedding, summer vacation, first date, casual coffee run, job interview, or winter holiday party, the AI clothes recommender provides contextual outfit recommendations that fit the dress code.",
  },
  {
    q: "Can Slidez help me find clothes that match my existing style?",
    a: "Yes. You can describe or upload pieces you already own (like a favorite black blazer or leather boots), and Slidez will suggest complementary items to build fresh, cohesive looks around your current wardrobe.",
  },
  {
    q: "Can I see how recommended clothes look before buying?",
    a: "Yes. Slidez includes built-in AI Virtual Try-On. Upload a photo of yourself to see the recommended clothes fitted realistically onto your body before you make any online purchase.",
  },
  {
    q: "Does Slidez offer personalized clothing recommendations?",
    a: "Yes. Slidez offers deeply personalized fashion recommendations by combining occasion context, style cues, color matching, and virtual try-on previews specifically calibrated to your taste.",
  },
  {
    q: "Is an AI clothes recommender better than traditional online shopping?",
    a: "Traditional online shopping often leaves you scrolling through thousands of disjointed products with uncertainty about fit and pairing. An AI clothes recommender curates full outfits tailored to you and allows virtual try-on, saving hours of searching and drastically reducing returns.",
  },
  {
    q: "Is Slidez's AI clothes recommender free to use?",
    a: "Yes. Slidez is 100% free to use on iOS and Android. You can generate unlimited outfit recommendations, explore personalized clothing ideas, and try on looks with zero subscription fees.",
  },
];

const RELATED_PAGES = [
  { label: "AI Fashion Stylist", href: "/ai-fashion-stylist", desc: "Create complete outfits and discover your signature look with AI." },
  { label: "Free AI Stylist App", href: "/free-ai-stylist-app", desc: "Plan your wardrobe with a free virtual stylist app." },
  { label: "AI Virtual Try-On", href: "/ai-virtual-try-on", desc: "See how clothes look on your photo before buying." },
  { label: "Outfit Ideas Hub", href: "/outfit-ideas", desc: "Browse curated AI outfit ideas for every event and dress code." },
  { label: "What to Wear", href: "/what-to-wear", desc: "Not sure what to wear today? Let AI style you in seconds." },
  { label: "Try On From Anywhere", href: "/try-on-from-anywhere", desc: "Import clothes from Instagram or shopping sites and try them on." },
];

/* ── Page Component ───────────────────────────────────────────── */

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "Free AI clothes recommender",
          title: "Free AI Clothes Recommender",
          subtitle: "Find clothes that match your style with an AI clothes recommender. Get personalized fashion recommendations, discover coordinated looks, and try clothes on before you buy.",
          submitLabel: "Recommend outfits",
          prompts: [
            "Find clothes that match a relaxed weekend brunch vibe",
            "Recommend an elegant dinner date outfit with leather jacket",
            "What should I wear to a creative office job interview?",
            "Style a monochrome minimalist outfit for autumn",
          ],
        }}
      >
        <div className="ais sx">
          <Block
            eyebrow="Personalized Fashion Intelligence"
            title="Stop Guessing Which Clothes Will Suit You"
            lead="Online shopping often leads to decision fatigue, mismatched items, and costly returns. Our AI clothing recommender analyzes cut, color, aesthetics, and proportions to ensure every piece works in harmony with your style."
          >
            <Cards
              cols={2}
              wide
              items={PROBLEM_POINTS.map((c) => ({ title: c.title, body: c.desc, img: c.img, tag: c.badge }))}
            />
          </Block>

          <Block
            eyebrow="Smart Curation Engine"
            title="AI Clothing Recommendations Tailored to You"
            lead="Experience full-look recommendations generated with deep understanding of garment pairing, body proportions, and lifestyle aesthetics."
          >
            <PointList
              items={[
              {
                title: "Style Taste Learning",
                body: (
                  <>
                    <p>The clothing recommendation app learns what you love and what you dismiss, continuously refining fashion recommendations to match your evolving wardrobe.</p>
                    <p className="fi">Adaptive Taste Mapping</p>
                  </>
                ),
              },
              {
                title: "Complete Coordinated Looks",
                body: (
                  <>
                    <p>Never worry about how to style a single piece. Get head-to-toe outfits including tops, bottoms, shoes, and accessories assembled seamlessly.</p>
                    <p className="fi">Full-Outfit Assembly</p>
                  </>
                ),
              },
              {
                title: "Virtual Fitting Preview",
                body: (
                  <>
                    <p>Preview AI clothing recommendations on your own photo with realistic virtual try-on, eliminating the uncertainty of online fashion purchases.</p>
                    <p className="fi">Visual Try-On Included</p>
                  </>
                ),
              },
            ]}
            />
            <Stats
              items={[["100%", "Free to Use"], ["< 3s", "Instant Styling"], ["500k+", "Looks Created"], ["24/7", "Always Available"]]}
            />
          </Block>

          <Steps
            eyebrow="Step by Step"
            title="How Slidez's AI Clothes Recommender Works"
            lead={"From entering a simple idea to seeing complete, photorealistic outfit suggestions on your body in four straightforward steps."}
            steps={HOW_IT_WORKS_STEPS}
          />

          <Split
            eyebrow="Visual Fitting Room"
            title="See How Your Choices Could Look Before You Buy"
            lead="No more wondering whether a trending jacket matches your frame or if those trousers drape properly. With Slidez, you don't just receive text suggestions — you see the outfit realistically fitted onto your photo."
            points={[
              { title: "Eliminate Fitting Room Anxiety", body: "Preview cuts, sleeve lengths, and proportions accurately on your own figure." },
              { title: "Reduce Sizing and Return Hassles", body: "Make confident purchasing decisions and stop returning ill-fitting garments." },
              { title: "Mix Real Brands With Your Closet", body: "Test new pieces from top fashion retailers alongside your staple clothing." },
            ]}
            cta={{ label: "Try Virtual Dressing Room", href: "/download" }}
            img="/screenshots/ai-stylist-demo.png"
            alt="Slidez AI Clothes Recommender and Virtual Try-On demonstration"
          />

          <Points
            eyebrow="All-In-One Styling Toolkit"
            title="Everything You Need to Plan Better Outfits"
            lead="Our fashion recommendation app combines deep style analysis, instant outfit assembly, and digital closet planning into one seamless experience."
            items={FEATURES_GRID.map((f) => ({ title: f.title, body: f.desc }))}
          />

          <Cta
            large
            eyebrow="Available Free on iOS & Android"
            title="Get Personalized Clothing Recommendations Today"
            lead="Join thousands who style smarter, dress with confidence, and try on clothes virtually before purchasing."
            label="Open Slidez AI Clothes Recommender"
            href="/download"
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="Questions & Answers"
            title="Frequently Asked"
            items={FAQS_LIST}
          />

          <LinkRow eyebrow="Explore More" title="Related Styling Features" items={RELATED_PAGES} />
        </div>
      </LandingShell>
    </>
  );
}
