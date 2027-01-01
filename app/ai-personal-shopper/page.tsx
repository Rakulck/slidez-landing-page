import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Flow, ToPrompt } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata & SEO ───────────────────────────────────────────── */

const TITLE = "AI Personal Shopper: Find Clothes for Your Style";
const DESCRIPTION =
  "Find clothes you'll love with an AI personal shopper. Get personalized fashion recommendations, discover new outfits, and see looks before you buy.";
const CANONICAL = `${CANONICAL_BASE}/ai-personal-shopper`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ai personal shopper",
    "ai personal shopper app",
    "ai personal shopping assistant",
    "ai fashion personal shopper",
    "ai shopping assistant",
    "personalized shopping assistant",
    "personalized fashion shopping",
    "ai clothing shopping assistant",
    "fashion shopping app",
    "personal shopper app",
    "ai clothes shopping assistant",
    "personalized clothing recommendations",
    "ai fashion recommendations",
    "online personal shopper",
    "virtual personal shopper",
    "smart fashion shopping",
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

/* ── Structured Data Schemas (JSON-LD) ────────────────────────── */

const howToSchema = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How Slidez's AI Personal Shopper Works",
  description:
    "Follow these 5 steps to find clothes you love, get personalized fashion recommendations, and visualize outfits on yourself before shopping.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Tell Slidez What You're Looking For",
      text: "Describe the style, occasion, clothing item, or type of outfit you want. From effortless weekend casual to formal events, tell the AI shopping assistant your aesthetic.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Get Personalized Fashion Recommendations",
      text: "Slidez helps you discover clothing and outfit ideas based on your preferences, silhouette, and color harmony.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Explore Different Looks",
      text: "Compare styles, combinations, colors, and complete coordinated outfits with tops, bottoms, outerwear, and accessories.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "See the Look on You",
      text: "Use built-in AI virtual try-on to visualize selected clothing and complete outfits realistically on your own photo before making any purchase.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Shop With More Confidence",
      text: "Find the clothes you truly love, eliminate fit uncertainty, and make well-informed purchase decisions with zero buyer's remorse.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI personal shopper?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI personal shopper is an intelligent digital shopping assistant that leverages artificial intelligence to understand your personal style, body proportions, and wardrobe needs. Unlike traditional retail algorithms that push generic bestsellers, an AI personal shopper curates head-to-toe outfits, suggests complementary garments, and helps you discover clothes you will genuinely wear.",
      },
    },
    {
      "@type": "Question",
      name: "How does an AI personal shopper work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI personal shopper works by analyzing your style prompts, preferred aesthetics, occasion dress codes, and fit criteria. It scans extensive fashion catalogs and style knowledge to assemble balanced, cohesive outfits. On Slidez, it also incorporates realistic virtual try-on technology, allowing you to preview recommended clothes directly on your photo.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI personal shopper recommend clothes based on my style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez adapts specifically to your aesthetic — whether you favor minimalist streetwear, quiet luxury, relaxed business casual, vintage bohemian, or athletic casual. The AI clothing shopping assistant refines recommendations as you save or swap pieces, tailoring each look to your distinct taste.",
      },
    },
    {
      "@type": "Question",
      name: "Can Slidez recommend clothes for different occasions?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Whether you need an outfit for a summer wedding, a job interview, date night at a rooftop restaurant, a casual coffee meet-up, or winter holiday travels, Slidez suggests occasion-ready fashion that respects dress codes while elevating your personal vibe.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI personal shopper consider my preferences when recommending clothes?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez considers your color preferences, preferred silhouettes, coverage requirements, and specific items you want to style around (such as a black blazer or leather boots) to create tailored, cohesive looks.",
      },
    },
    {
      "@type": "Question",
      name: "Can Slidez help me discover new clothing styles?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! If you are stuck in a style rut, Slidez introduces fresh fashion aesthetics, trend-forward layering ideas, and new color combinations that step slightly outside your comfort zone while still flattering your proportions.",
      },
    },
    {
      "@type": "Question",
      name: "Can I see how recommended clothes look on me before buying?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez includes an advanced AI virtual try-on engine. Simply upload a photo of yourself or select a representative model profile, and you can see how recommended garments drape, fit, and combine on your body before spending any money.",
      },
    },
    {
      "@type": "Question",
      name: "Does Slidez offer personalized fashion recommendations?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez specializes in hyper-personalized fashion shopping. Every recommendation is built around your individual style prompts, occasion context, and virtual try-on feedback rather than one-size-fits-all advertisements.",
      },
    },
    {
      "@type": "Question",
      name: "Can an AI personal shopper help me shop online?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez helps you browse items from top online fashion brands, discover where to purchase each component of an outfit, and import items from any shopping site or social platform (like Instagram and Pinterest) to try them on virtually.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's AI personal shopper free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez's AI personal shopper app is 100% free to use on iOS, Android, and web. You can generate unlimited outfit recommendations, explore personalized clothing ideas, and try on looks with zero subscription fees.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Personal Shopper", item: CANONICAL },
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
  name: "Slidez AI Personal Shopper",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const SAMPLE_LOOKS = [
  {
    title: "Minimalist City Chic",
    occasion: "Daily Smart Casual",
    vibe: "Clean, Tailored, Modern",
    src: "/inspiration/street-minimal.jpg",
    alt: "Minimalist city chic outfit recommended by Slidez AI personal shopper",
    tags: ["Neutral Palette", "Wide-Leg Trousers", "Boxy Blazer"],
  },
  {
    title: "Elevated Dinner Date",
    occasion: "Evening Drinks & Dinner",
    vibe: "Sleek, Sophisticated, Confident",
    src: "/outfits/restaurant-dinner.jpeg",
    alt: "Evening dinner date outfit curated by personal shopping assistant",
    tags: ["Midi Dress / Silk Skirt", "Statement Jewelry", "Heeled Boots"],
  },
  {
    title: "Smart Casual Office",
    occasion: "Workplace & Client Meetings",
    vibe: "Polished, Comfortable, Professional",
    src: "/outfits/winter-office.jpeg",
    alt: "Smart office outfit recommended by AI fashion personal shopper",
    tags: ["Layered Knitwear", "Structured Trousers", "Classic Loafers"],
  },
  {
    title: "Weekend Brunch & Stroll",
    occasion: "Casual Weekend Vibes",
    vibe: "Effortless, Relaxed, Contemporary",
    src: "/inspiration/summer-casual.jpg",
    alt: "Relaxed weekend brunch outfit styled by virtual personal shopper",
    tags: ["Relaxed Denim", "Linen Shirt", "Minimal White Sneakers"],
  },
];

const SHOPPING_UNCERTAINTY_SOLUTIONS = [
  {
    title: "Eliminate Sizing & Fit Guesswork",
    body: "Stop wondering if clothes will flatter your proportions. Visualize the complete look mapped to your silhouette before purchasing.",
  },
  {
    title: "Guaranteed Palette & Color Harmony",
    body: "Every recommended piece is styled with complementary undertones and balanced contrast that elevates your natural complexion.",
  },
  {
    title: "Build Head-to-Toe Coordinated Looks",
    body: "Say goodbye to 'closet full of clothes, nothing to wear'. Slidez ensures every top has matching bottoms, shoes, and outerwear.",
  },
  {
    title: "Shop Around Pieces You Already Own",
    body: "Tell the AI personal shopper about a favorite jacket or pair of boots, and get outfits that seamlessly integrate with your existing wardrobe.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Tell Slidez What You're Looking For",
    body: "Describe the style, occasion, clothing, or type of outfit you want. Type anything from 'Parisian chic for autumn' to 'formal dinner outfit with comfortable shoes'.",
    badge: "Step 1: Style Prompt",
  },
  {
    step: "02",
    title: "Get Personalized Fashion Recommendations",
    body: "Slidez helps you discover clothing and outfit ideas based on your preferences, evaluating cut, balance, occasion etiquette, and aesthetic alignment.",
    badge: "Step 2: AI Recommendations",
  },
  {
    step: "03",
    title: "Explore Different Looks",
    body: "Compare styles, combinations, colors, and complete outfits. Swap individual pieces with one tap until the entire ensemble matches your taste.",
    badge: "Step 3: Look Exploration",
  },
  {
    step: "04",
    title: "See the Look on You",
    body: "Use virtual try-on to visualize selected clothing and outfits. Upload your photo and see how the drape, fit, and proportions appear on your own body.",
    badge: "Step 4: Virtual Fitting",
  },
  {
    step: "05",
    title: "Shop With More Confidence",
    body: "Find the clothes you like and make a more informed purchase decision. Buy the exact items with zero doubt about how they'll look when they arrive.",
    badge: "Step 5: Confident Checkout",
  },
];

const CAPABILITIES = [
  {
    title: "Personalized clothing recommendations",
    desc: "Cuts, silhouettes, and fabrics hand-selected specifically for your personal aesthetic and body type.",
  },
  {
    title: "AI fashion recommendations",
    desc: "Smart algorithmic styling based on color theory, occasion dress codes, and current fashion sensibilities.",
  },
  {
    title: "Outfit ideas for different occasions",
    desc: "From wedding guest attire to business meetings, date nights, and casual weekends — ready for any event.",
  },
  {
    title: "Personal style discovery",
    desc: "Uncover and refine your unique aesthetic profile if you are looking to reinvent your day-to-day fashion.",
  },
  {
    title: "Virtual try-on",
    desc: "Photo-realistic preview that projects garments onto your personal photo or representative model silhouette.",
  },
  {
    title: "Clothing and outfit exploration",
    desc: "Easily mix-and-match separates, swap layers, and test alternative colors across thousands of items.",
  },
  {
    title: "Fashion inspiration from different sources",
    desc: "Import looks from Instagram, Pinterest, or your favorite online stores and try them on instantly.",
  },
  {
    title: "Shopping assistance",
    desc: "Direct guidance on where to find pieces, how to style them, and what accessories bring the look together.",
  },
];

const RELATED_PAGES = [
  {
    label: "AI Clothes Recommender",
    href: "/ai-clothes-recommender",
    desc: "Find clothes that suit your style with algorithmic clothing suggestions.",
  },
  {
    label: "AI Fashion Stylist",
    href: "/ai-fashion-stylist",
    desc: "Create full coordinated outfits with an intelligent virtual stylist.",
  },
  {
    label: "AI Outfit Generator",
    href: "/ai-outfit-generator",
    desc: "Generate complete outfits for any vibe, weather, or event in seconds.",
  },
  {
    label: "AI Virtual Try-On",
    href: "/ai-virtual-try-on",
    desc: "See how clothes look on your own body photo before spending money.",
  },
];

const RECOMMENDED_BLOGS = [
  {
    title: "How AI Personalizes Online Fashion Shopping",
    href: "/blog/how-ai-personalizes-online-fashion-shopping",
    desc: "Discover how AI shopping assistants are eliminating return rates and revolutionizing online retail.",
  },
  {
    title: "How to Stop Buying Clothes You Never Wear",
    href: "/blog/how-to-stop-buying-clothes-you-never-wear",
    desc: "Practical strategies to make smarter wardrobe investments using personal shopper tools.",
  },
  {
    title: "Virtual Try-On vs Online Shopping",
    href: "/blog/virtual-try-on-vs-online-shopping",
    desc: "Why visualizing clothes on your body is the new gold standard for online apparel shopping.",
  },
  {
    title: "AI Stylist vs Human Personal Stylist",
    href: "/blog/ai-stylist-vs-human-stylist",
    desc: "Comparing costs, convenience, and styling speed between AI tools and traditional personal shoppers.",
  },
];

/* ── Page Component ───────────────────────────────────────────── */

export default function AIPersonalShopperPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "AI personal shopper",
          title: "AI Personal Shopper for Smarter Fashion Shopping",
          subtitle: <>
              Slidez acts as your personal AI shopping assistant to help you discover clothes you love, get personalized fashion
              recommendations for any occasion, and explore coordinated looks before buying.
            </>,
          submitLabel: "Find my style",
        }}
      >
        <div className="ais sx">
          <Block
            eyebrow="Smart Fashion Discovery"
            title="Find Clothes You'll Actually Want to Wear"
            lead="Online shopping often feels like an endless cycle of scrolling, second-guessing fits, and returning items that looked great on a model but disappointing in real life. Slidez works as your AI personal shopper to remove the uncertainty: discovering pieces tailored to your exact taste, body shape, and lifestyle so you can shop with confidence."
          >
            <Cards
              items={SAMPLE_LOOKS.map((l) => ({
                title: l.title,
                img: l.src,
                alt: l.alt,
                tag: l.occasion,
                sub: `Vibe: ${l.vibe}`,
                chips: l.tags,
              }))}
            />
            <PointList items={SHOPPING_UNCERTAINTY_SOLUTIONS} />
          </Block>

          <Points
            eyebrow="Intelligent Styling"
            title="Your Personal Shopper, Powered by AI"
            lead="Experience fashion shopping reimagined. Slidez combines fashion discovery, personalized recommendations, outfit inspiration from multiple platforms, and instant virtual try-on into one seamless personal shopping assistant."
            items={[
              { title: "AI Fashion Discovery", body: "Instead of browsing through thousands of irrelevant catalog pages, type what you are envisioning in natural language. Our AI retrieves garments tailored to your criteria instantly." },
              { title: "Personalized Recommendations", body: "Get curated outfit pairings designed around color balance, proportion harmony, and dress code appropriateness for work, dating, vacations, or formal events." },
              { title: "Multi-Source Outfit Inspiration", body: "Save inspiration from Instagram, Pinterest, or trending street style looks and let the personal shopping app find real matching pieces you can buy." },
              { title: "Virtual Try-On Fitting Room", body: "Visualize selected clothing on your own body photo before purchasing. Experience true fit confidence with photorealistic draping and silhouette modeling." },
            ]}
          />

          <ToPrompt
            lead="Try typing an occasion or aesthetic to see how the AI Personal Shopper works:"
            label="Ask AI Shopper"
          />

          <Steps
            eyebrow="Step-by-Step Workflow"
            title="How Slidez's AI Personal Shopper Works"
            lead="From finding outfit inspiration to testing looks in a virtual fitting room, here is how Slidez guides your shopping journey from start to finish."
            steps={HOW_IT_WORKS_STEPS.map((s) => ({ title: s.title, body: s.body, tag: s.badge }))}
          />

          <Block
            eyebrow="Virtual Try-On Visuals"
            title="See Your Style Before You Shop"
            lead="Why guess if a recommended shirt or dress will suit you? Slidez lets you visualize clothing and outfit ideas on your own photo before deciding what to buy."
          >
            <Flow
              from={{
                step: "Step 1",
                title: "Choose Recommended Item",
                img: "/outfits/oversized-white-tee.jpeg",
                alt: "Recommended clothing product",
                note: "Selected by AI Personal Shopper",
              }}
              engine={{ title: "AI Neural Try-On" }}
              to={{
                step: "Step 2",
                title: "See It On Your Body",
                img: "/models/brunette-woman.png",
                alt: "Virtual try-on model preview",
                note: "Realistic fit, drape, and proportion",
              }}
            />
            <Stats
              items={[
                ["100% Free", "Unlimited try-ons on iOS & Android"],
                ["< 5 Seconds", "Instant AI garment fitting preview"],
                ["Zero Remorse", "Drastically reduce return trips"],
              ]}
            />
          </Block>

          <Points
            eyebrow="Comprehensive Capabilities"
            title="Everything You Need for Smarter Fashion Shopping"
            lead="Whether you need complete outfit ideas, style advice, or virtual try-on before checkout, Slidez brings all your fashion tools into one intuitive personal shopping assistant app."
            items={CAPABILITIES.map((c) => ({ title: c.title, body: c.desc }))}
          />

          <Cta
            large
            eyebrow="Get Started Free"
            title="Open Slidez AI Personal Shopper"
            lead="Discover clothes you love, generate coordinated outfit ideas, and try garments on your own photo in seconds. Free on iOS and Android."
            label="Open Slidez App"
            href="/download"
            secondary={{ label: "Explore Virtual Try-On", href: "/ai-virtual-try-on" }}
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="Questions & Answers"
            title="Frequently Asked"
            lead="Everything you need to know about using an AI personal shopper, getting personalized recommendations, and trying on clothes virtually."
            items={faqSchema.mainEntity.map((f) => ({ q: f.name, a: f.acceptedAnswer.text }))}
          />

          <LinkRow eyebrow="Keep exploring" title="Explore More Slidez AI Tools" items={RELATED_PAGES} />
          <LinkRow eyebrow="On the blog" title="Recommended Fashion Guides" items={RECOMMENDED_BLOGS.map((b) => ({ label: b.title, href: b.href, desc: b.desc }))} />
        </div>
      </LandingShell>
    </>
  );
}
