import Link from "next/link";
import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Split } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata ─────────────────────────────────────────────────── */

const TITLE = "AI Outfit Generator: Create Personalized Outfits Instantly";
const DESCRIPTION =
  "Plan outfits effortlessly with an AI-powered outfit planner app. Organize your wardrobe, create stylish looks, and get personalized outfit recommendations.";
const CANONICAL = `${CANONICAL_BASE}/ai-outfit-generator`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI Outfit Generator",
    "ai outfit generator",
    "ai outfit generator app",
    "ai outfit creator",
    "ai outfit maker",
    "outfit generator",
    "outfit generator from photo",
    "outfit inspiration",
    "free ai outfit generator",
    "ai clothing app",
    "virtual outfit planner",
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
  name: "How to Use Slidez's AI Outfit Generator",
  description: "Create complete, personalized outfits and try them on virtually using Slidez AI Outfit Generator.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Describe your event, aesthetic, or upload a photo",
      text: "Enter your style prompt — such as 'casual date night outfit' or 'smart casual for a tech conference' — or upload a photo of a clothing item you want to style.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "AI generates a complete coordinated outfit",
      text: "The AI outfit maker matches tops, bottoms, outerwear, footwear, and accessories tailored to your vibe and body proportions.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Refine and explore alternative pieces",
      text: "Easily swap individual items, experiment with different colorways, or adjust the formality with a single tap.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Virtually try on the outfit on your own photo",
      text: "See how the full ensemble looks on your body using realistic AI Virtual Try-On before making any buying decisions.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI outfit generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI outfit generator is an advanced digital fashion tool that uses artificial intelligence to instantly create complete, stylish outfit combinations. By analyzing your prompts, style preferences, occasion, or uploaded photos, it suggests harmonized tops, bottoms, shoes, and accessories.",
      },
    },
    {
      "@type": "Question",
      name: "How does an AI outfit generator work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI outfit generator leverages deep learning models trained on fashion design principles, color theory, aesthetic categories, and garment pairings. When given an occasion or style description, it evaluates millions of combinations to assemble a cohesive look in seconds.",
      },
    },
    {
      "@type": "Question",
      name: "Can I generate outfits based on my personal style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez adapts to any personal aesthetic — including minimalist, streetwear, old money, vintage, business chic, bohemian, or casual luxury. As you interact, the AI tailors its suggestions to your specific preferences.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI outfit generator create outfits from a photo?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. With Slidez, you can upload a photo of any clothing item you own or see online (such as a jacket, dress, or pair of sneakers), and the AI will generate full outfits built around that specific item.",
      },
    },
    {
      "@type": "Question",
      name: "Can I generate outfits for different occasions?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Slidez covers hundreds of occasions — including cocktail parties, weddings, date nights, casual weekends, office workdays, concert festivals, beach vacations, and seasonal gatherings.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI recommend clothes that match my style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez provides personalized clothing recommendations that align with your taste, silhouette, and favorite color palettes, helping you discover new pieces that integrate seamlessly into your wardrobe.",
      },
    },
    {
      "@type": "Question",
      name: "Can I try an outfit virtually before buying it?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez includes realistic AI Virtual Try-On. You can upload your photo to preview how any generated outfit fits and drapes on your body before purchasing.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's AI outfit generator free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez is completely free on iOS and Android. You can generate unlimited outfits, plan your wardrobe, and use virtual try-on at no cost without hidden subscriptions.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI outfit generator help me shop for new clothes?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez curates pieces from leading fashion brands and allows you to discover where to buy individual items that make up your generated look.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between an AI outfit generator and an AI stylist?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI outfit generator focuses primarily on instantly assembling and generating complete clothing combinations from prompts or photos. An AI stylist encompasses broader personal styling features, such as continuous taste learning, wardrobe auditing, body shape consultation, and virtual try-on. Slidez brings both capabilities together in one unified app.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Outfit Generator", item: CANONICAL },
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
  name: "Slidez AI Outfit Generator",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const OUTFIT_CREATOR_CARDS = [
  {
    title: "Instant Style Matching",
    desc: "Generate coordinated outfits from a simple prompt or event vibe. Complete looks assembled in seconds without endless searching.",
    img: "/inspiration/party.jpg",
    badge: "Prompt to Outfit",
  },
  {
    title: "Outfit Generator From Photo",
    desc: "Upload a picture of an item from your closet or social media. The AI builds complementary outfits around that centerpiece.",
    img: "/inspiration/black-dress.jpg",
    badge: "Photo-Driven",
  },
  {
    title: "Endless Outfit Inspiration",
    desc: "Discover trending aesthetics, fresh layering concepts, and seasonal color palettes customized to your aesthetic.",
    img: "/inspiration/casual-men.jpg",
    badge: "Inspiration Engine",
  },
  {
    title: "Proportion & Silhouette Balance",
    desc: "Achieve balanced proportions with curated pairings of outerwear, tops, tailored trousers, footwear, and accessories.",
    img: "/inspiration/winter-street.jpg",
    badge: "Proportion Harmony",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Describe your occasion or upload a photo",
    body: "Tell the AI what you need — from a chic dinner date look to a summer festival outfit — or upload a photo of a piece you want to style.",
  },
  {
    step: "02",
    title: "AI analyzes aesthetics, cuts, and colors",
    body: "The AI outfit creator evaluates thousands of garment combinations, matching cuts, textures, and color harmonies into a complete look.",
  },
  {
    step: "03",
    title: "Customize and refine individual pieces",
    body: "Review the suggested ensemble. Swap pieces, adjust footwear, or switch layers with instant alternative recommendations.",
  },
  {
    step: "04",
    title: "Virtually try on your outfit before buying",
    body: "See the finished look on your own photo using AI Virtual Try-On, making online styling and shopping completely effortless.",
  },
];

const FEATURES_GRID = [
  {
    title: "AI Outfit Creator & Maker",
    desc: "Generate complete, fashion-forward outfits with tops, bottoms, shoes, and accessories matched for any dress code.",
  },
  {
    title: "Outfit Generator From Photo",
    desc: "Snap a photo of a single clothing item or screenshot an aesthetic you love to generate full looks built around it.",
  },
  {
    title: "Daily Outfit Inspiration",
    desc: "Never struggle with what to wear. Get curated daily styling ideas tailored to the weather, your schedule, and personal taste.",
  },
  {
    title: "AI Virtual Try-On",
    desc: "Preview any generated outfit directly on your body before buying. Test proportions, colors, and drape in realistic photorealism.",
  },
  {
    title: "Closet & Wardrobe Integration",
    desc: "Style pieces you already own with fresh recommendations, maximizing the versatility of your current wardrobe.",
  },
  {
    title: "Free to Use Forever",
    desc: "Enjoy unlimited outfit creation, prompt-based styling, and virtual try-on with zero subscription fees.",
  },
];

const FAQS_LIST = [
  {
    q: "What is an AI outfit generator?",
    a: "An AI outfit generator is an advanced digital fashion tool that uses artificial intelligence to instantly create complete, stylish outfit combinations. By analyzing your prompts, style preferences, occasion, or uploaded photos, it suggests harmonized tops, bottoms, shoes, and accessories.",
  },
  {
    q: "How does an AI outfit generator work?",
    a: "An AI outfit generator leverages deep learning models trained on fashion design principles, color theory, aesthetic categories, and garment pairings. When given an occasion or style description, it evaluates millions of combinations to assemble a cohesive look in seconds.",
  },
  {
    q: "Can I generate outfits based on my personal style?",
    a: "Yes. Slidez adapts to any personal aesthetic — including minimalist, streetwear, old money, vintage, business chic, bohemian, or casual luxury. As you interact, the AI tailors its suggestions to your specific preferences.",
  },
  {
    q: "Can an AI outfit generator create outfits from a photo?",
    a: "Yes. With Slidez, you can upload a photo of any clothing item you own or see online (such as a jacket, dress, or pair of sneakers), and the AI will generate full outfits built around that specific item.",
  },
  {
    q: "Can I generate outfits for different occasions?",
    a: "Absolutely. Slidez covers hundreds of occasions — including cocktail parties, weddings, date nights, casual weekends, office workdays, concert festivals, beach vacations, and seasonal gatherings.",
  },
  {
    q: "Can AI recommend clothes that match my style?",
    a: "Yes. Slidez provides personalized clothing recommendations that align with your taste, silhouette, and favorite color palettes, helping you discover new pieces that integrate seamlessly into your wardrobe.",
  },
  {
    q: "Can I try an outfit virtually before buying it?",
    a: "Yes. Slidez includes realistic AI Virtual Try-On. You can upload your photo to preview how any generated outfit fits and drapes on your body before purchasing.",
  },
  {
    q: "Is Slidez's AI outfit generator free to use?",
    a: "Yes. Slidez is completely free on iOS and Android. You can generate unlimited outfits, plan your wardrobe, and use virtual try-on at no cost without hidden subscriptions.",
  },
  {
    q: "Can an AI outfit generator help me shop for new clothes?",
    a: "Yes. Slidez curates pieces from leading fashion brands and allows you to discover where to buy individual items that make up your generated look.",
  },
  {
    q: "What is the difference between an AI outfit generator and an AI stylist?",
    a: "An AI outfit generator focuses primarily on instantly assembling and generating complete clothing combinations from prompts or photos. An AI stylist encompasses broader personal styling features, such as continuous taste learning, wardrobe auditing, body shape consultation, and virtual try-on. Slidez brings both capabilities together in one unified app.",
  },
];

const RELATED_PAGES = [
  { label: "AI Clothes Recommender", href: "/ai-clothes-recommender", desc: "Get smart, personalized clothing recommendations tailored to your style." },
  { label: "AI Fashion Stylist", href: "/ai-fashion-stylist", desc: "Create complete outfits and discover your signature look with AI." },
  { label: "Free AI Stylist App", href: "/free-ai-stylist-app", desc: "Plan your wardrobe with a free virtual stylist app." },
  { label: "AI Virtual Try-On", href: "/ai-virtual-try-on", desc: "See how clothes look on your photo before buying." },
  { label: "Outfit Ideas Hub", href: "/outfit-ideas", desc: "Browse curated AI outfit ideas for every event and dress code." },
  { label: "What to Wear", href: "/what-to-wear", desc: "Not sure what to wear today? Let AI style you in seconds." },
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
          ariaLabel: "Free AI outfit generator",
          title: "Free AI Outfit Generator",
          subtitle: "Create personalized outfits instantly with an AI outfit generator app. Discover endless outfit inspiration, generate complete looks with our AI outfit creator, and try on styles before you buy.",
          submitLabel: "Generate outfit",
          prompts: [
            "Create a chic date night outfit with neutral tones",
            "Generate a street style look with baggy jeans and sneakers",
            "What should I wear to an outdoor summer wedding?",
            "Style a cozy minimalist winter outfit with a trench coat",
          ],
        }}
      >
        <div className="ais sx">
          <Block
            eyebrow="Intelligent Outfit Creation"
            title="Create Your Perfect Outfit With AI"
            lead="Never get stuck staring at an empty wardrobe. Our AI outfit creator transforms simple style prompts and photos into complete, coordinated outfits ready for any occasion."
          >
            <Cards
              cols={2}
              wide
              items={OUTFIT_CREATOR_CARDS.map((c) => ({ title: c.title, body: c.desc, img: c.img, tag: c.badge }))}
            />
          </Block>

          <Block
            eyebrow="State-of-the-Art Outfit Engine"
            title="AI Outfit Maker for Every Dress Code"
            lead="Whether you need everyday casual inspiration or a high-impact evening look, our AI generates balanced, head-to-toe styling instantly."
          >
            <PointList
              items={[
              {
                title: "Prompt-to-Look Generation",
                body: (
                  <>
                    <p>Type any vibe, aesthetic, or event. The AI outfit generator creates fully matched clothing combinations ready to wear.</p>
                    <p className="fi">Instant Style Generation</p>
                  </>
                ),
              },
              {
                title: "Outfit Generator From Photo",
                body: (
                  <>
                    <p>Upload an image of a single piece from your closet or Pinterest, and let the AI build coordinated looks around it.</p>
                    <p className="fi">Visual Wardrobe Pairing</p>
                  </>
                ),
              },
              {
                title: "Virtual Try-On Confidence",
                body: (
                  <>
                    <p>Try on your generated outfits virtually on your own photo before you buy anything, guaranteeing the perfect look.</p>
                    <p className="fi">Photorealistic Try-On</p>
                  </>
                ),
              },
            ]}
            />
            <Stats
              items={[["100%", "Free App"], ["< 3s", "Generation Speed"], ["100+", "Dress Codes"], ["24/7", "Style On Demand"]]}
            />
          </Block>

          <Steps
            eyebrow="Step by Step"
            title="How Slidez's AI Outfit Generator Works"
            lead={
              <>
                Turn any idea into a fully styled, photorealistic outfit in four easy steps.{" "}
                <Link href="/ai-stylist" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
                  How AI styling works
                </Link>
              </>
            }
            steps={HOW_IT_WORKS_STEPS}
          />

          <Split
            eyebrow="Virtual Try-On Experience"
            title="See Your Outfit Before You Buy"
            lead="Shopping online shouldn't feel like a gamble. Slidez lets you test full outfits on your own photo, so you can evaluate proportions, color contrast, and styling compatibility before spending a penny."
            points={[
              { title: "Accurate Fit & Silhouette Preview", body: "See how different garment silhouettes hang and look on your natural frame." },
              { title: "Shop Directly From Outfits", body: "Easily find and purchase the exact items curated in your generated looks." },
              { title: "Zero Guesswork or Returns", body: "Know with total confidence that the outfit looks stunning before you order." },
            ]}
            cta={{ label: "Try Virtual Dressing Room", href: "/download" }}
            img="/screenshots/import-outfit-mockup.png"
            alt="Slidez AI Outfit Generator and Virtual Try-On demonstration"
          />

          <Points
            eyebrow="Comprehensive Outfit Planner"
            title="Everything You Need to Plan Better Outfits"
            lead="Our AI outfit creator combines instant prompt styling, photo-driven garment pairing, and virtual try-on into one easy-to-use platform."
            items={FEATURES_GRID.map((f) => ({ title: f.title, body: f.desc }))}
          />

          <Cta
            large
            eyebrow="Available Free on iOS & Android"
            title="Create Your Dream Outfits With AI"
            lead="Explore limitless outfit combinations, style clothes from your closet, and try on new looks virtually in seconds."
            label="Open Slidez AI Outfit Generator"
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
