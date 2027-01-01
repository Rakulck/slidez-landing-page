import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Flow, Figure, Chips, ToPrompt } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata & SEO ───────────────────────────────────────────── */

const TITLE = "AI Autumn Outfit Generator | Discover Your Fall Style";
const DESCRIPTION =
  "Discover autumn outfit ideas with Slidez. Explore seasonal fashion, create stylish combinations, and virtually try on clothes before you buy.";
const CANONICAL = `${CANONICAL_BASE}/autumn-outfit-generator`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI Autumn Outfit Generator",
    "autumn outfit ideas",
    "autumn outfits for women",
    "autumn outfits for men",
    "fall outfit generator",
    "fall fashion outfits",
    "autumn clothing ideas",
    "autumn fashion inspiration",
    "casual autumn outfits",
    "autumn outfit combinations",
    "autumn wardrobe ideas",
    "autumn fashion trends",
    "what to wear in autumn",
    "autumn outfit planner",
    "fall fashion inspiration",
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
  name: "How Slidez's AI Autumn Outfit Generator Works",
  description:
    "Follow these 5 simple steps to discover autumn outfit ideas, plan stylish fall combinations, and virtually try on clothes before you buy.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Tell Slidez What You're Looking For",
      text: "Describe your desired style, temperature, occasion, or fall wardrobe aesthetic — from cozy oversized knitwear to sharp office trench coats.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Get Personalized Autumn Outfit Recommendations",
      text: "Slidez's AI analyzes color theory, seasonal palettes (earthy neutrals, terracotta, olive, camel), and body proportions to assemble coordinated autumn outfits.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Explore and Refine Different Looks",
      text: "Compare multiple styling combinations, swap layers (trench coat vs. leather jacket, chunky knits vs. turtlenecks), and adjust accessories with one tap.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Try Your Favorite Autumn Looks on Yourself",
      text: "Use built-in AI virtual try-on to see realistic drape, fit, and proportions of recommended autumn clothing directly on your photo.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Shop and Wear With Complete Confidence",
      text: "Find direct purchase links for each piece or recreate the outfits using staples in your current wardrobe without second-guessing.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is an AI autumn outfit generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "An AI autumn outfit generator is an intelligent fashion tool that uses artificial intelligence to create seasonal outfit ideas and complete fall clothing combinations. By analyzing your personal style, the weather, occasion, and current autumn fashion trends, it pairs complementary outerwear, knits, pants, and footwear — and allows you to virtually try them on before buying.",
      },
    },
    {
      "@type": "Question",
      name: "How can I generate autumn outfit ideas using AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Generating autumn outfit ideas on Slidez is effortless: simply type what you need in natural language (such as 'casual Sunday brunch in October' or 'business casual autumn outfit with a trench coat'), select an aesthetic or occasion chip, and Slidez instantly creates coordinated looks tailored to your preferences and body type.",
      },
    },
    {
      "@type": "Question",
      name: "What should I wear during autumn?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Autumn dressing is all about smart, breathable layering that adapts to shifting temperatures. Essential autumn wardrobe staples include lightweight base layers (cotton tees or fine knits), insulating mid-layers (cardigans, flannels, or cashmere sweaters), versatile outerwear (trench coats, leather jackets, or wool overcoats), durable bottoms (straight-leg denim, corduroys, or wool trousers), and footwear like Chelsea boots or leather loafers.",
      },
    },
    {
      "@type": "Question",
      name: "What are the best autumn outfits for women?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Top autumn outfits for women include: (1) A classic beige trench coat over a cream ribbed knit and wide-leg trousers with loafers, (2) An oversized chunky cardigan layered over a midi slip skirt with knee-high leather boots, (3) A leather moto jacket paired with high-waisted straight jeans and an ankle boot, and (4) A monochromatic camel wool sweater and trouser set for understated quiet luxury.",
      },
    },
    {
      "@type": "Question",
      name: "What are the best autumn outfits for men?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The best autumn outfits for men balance texture and structure: (1) A suede or chore jacket over an Oxford shirt and tailored chinos with leather boots, (2) A chunky waffle-knit sweater with dark selvedge denim and Chelsea boots, (3) A houndstooth or wool blazer over a merino turtleneck for smart-casual offices, and (4) A flannel overshirt layered over a neutral tee with relaxed-fit corduroys and clean leather sneakers.",
      },
    },
    {
      "@type": "Question",
      name: "How can I create stylish autumn outfits for different occasions?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tailor your layers to the dress code. For work, lean on structured pieces like tailored blazers and trench coats in warm neutrals. For casual weekends, prioritize cozy knits, field jackets, and durable denim. For evening dates, mix soft and edgy textures — such as silk and leather or velvet and wool — with sleek footwear. Slidez automatically adapts formality, warmth, and dress codes for any event.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI suggest autumn outfits based on my personal style?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez adapts to your unique aesthetic — whether you love minimalist streetwear, classic academia, quiet luxury, bohemian vintage, or sporty casual. You can also specify favorite colors (like olive, rust, or charcoal) or items you already own, and the AI autumn outfit planner will tailor looks that feel authentic to you.",
      },
    },
    {
      "@type": "Question",
      name: "Can I virtually try on autumn clothes before buying?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Slidez features advanced AI virtual try-on technology. Upload a photo of yourself or choose a model that matches your body type, and you can visualize recommended coats, sweaters, and full autumn outfits directly on your silhouette with realistic draping, texture rendering, and fit proportions.",
      },
    },
    {
      "@type": "Question",
      name: "Can I find clothes to recreate AI-generated autumn outfits?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Slidez pairs every outfit recommendation with direct shopping links and brand details, making it easy to purchase each piece. You can also use the outfit blueprint to mix and match with staple pieces you already have in your closet.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's AI autumn outfit generator free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, Slidez's AI autumn outfit generator is 100% free to use on iOS, Android, and web. You can generate unlimited seasonal outfit ideas, explore fall fashion trends, and virtually try on clothes with zero subscription fees.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Autumn Outfit Generator", item: CANONICAL },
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
  name: "Slidez AI Autumn Outfit Generator",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const SAMPLE_AUTUMN_LOOKS = [
  {
    title: "Tailored Trench & Wide-Leg Slacks",
    occasion: "Autumn Workwear & City Commute",
    vibe: "Structured, Polished, Timeless",
    src: "/fall-outfit-ideas-for-women.jpg",
    alt: "Autumn outfits for women with classic camel trench coat and tailored slacks",
    tags: ["Camel Trench", "Ribbed Knit", "Wide-Leg Trousers", "Leather Loafers"],
  },
  {
    title: "Rugged Flannel & Corduroy Chinos",
    occasion: "Casual Autumn Outfits for Men",
    vibe: "Textured, Warm, Masculine",
    src: "/fall-outfit-ideas-for-men.jpg",
    alt: "Autumn outfits for men with layered flannel overshirt and corduroy trousers",
    tags: ["Heavyweight Overshirt", "Merino Crewneck", "Corduroy Chinos", "Chelsea Boots"],
  },
  {
    title: "Ribbed Midi Dress & Leather Moto",
    occasion: "Fall Date Night & Evening Drinks",
    vibe: "Sleek, Romantic, Confident",
    src: "/fall-date-night-outfits.jpg",
    alt: "Fall date night outfit ideas with cozy knit midi and black leather jacket",
    tags: ["Ribbed Knit Midi", "Leather Jacket", "Burgundy Accents", "Knee-High Boots"],
  },
  {
    title: "Plaid Blazer & Cashmere Knit",
    occasion: "Smart Autumn Business Casual",
    vibe: "Sophisticated, Tailored, Modern",
    src: "/autumn-work-outfits.jpg",
    alt: "Autumn work outfits with check blazer and cashmere turtleneck",
    tags: ["Houndstooth Blazer", "Cashmere Layer", "Tailored Pants", "Leather Tote"],
  },
];

const AUTUMN_STYLE_SOLUTIONS = [
  {
    title: "Smart Temperature & Weather Layering",
    body: "Autumn mornings are crisp while afternoons warm up. Slidez balances breathable base layers, cozy knits, and light outerwear so you stay comfortable all day.",
  },
  {
    title: "Harmonized Fall Color Palettes",
    body: "Rich earth tones — warm camel, rust terracotta, deep olive, espresso brown, and burgundy — are matched with your skin tone and hair undertones.",
  },
  {
    title: "Balanced Proportions Without Bulk",
    body: "Fall layering can easily look oversized or heavy. Slidez structures your outfits with proportion contrast: chunky knits paired with sleek trousers and tailored cuts.",
  },
  {
    title: "Style Around Your Existing Wardrobe",
    body: "Got a favorite pair of leather boots, a wool trench, or a denim jacket? Slidez crafts fresh autumn outfit combinations centered around your staple pieces.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Tell Slidez What You're Looking For",
    body: "Describe your aesthetic, desired weather, or specific occasion. Type prompts like 'cozy oversized sweater outfit for apple picking' or 'smart casual fall office look with ankle boots'.",
    badge: "Step 1: Your Style Prompt",
  },
  {
    step: "02",
    title: "Get Personalized Autumn Outfit Recommendations",
    body: "The AI fashion stylist analyzes silhouette balance, autumn color harmonies, and dress codes to generate cohesive, stylish head-to-toe looks in seconds.",
    badge: "Step 2: AI Fashion Analysis",
  },
  {
    step: "03",
    title: "Explore Different Autumn Outfit Combinations",
    body: "Easily swap individual garments — test a leather biker jacket vs. a long wool coat, or switch loafers for knee-high boots with a single tap.",
    badge: "Step 3: Mix & Match Layers",
  },
  {
    step: "04",
    title: "Virtually Try On Autumn Clothes on Yourself",
    body: "Upload your photo or pick an avatar to preview how recommended knits, outerwear, and trousers drape and fit your body before making any purchase.",
    badge: "Step 4: AI Virtual Fitting Room",
  },
  {
    step: "05",
    title: "Step Out in Confident Fall Style",
    body: "Shop the exact items with direct store links, or recreate the AI-generated autumn outfit ideas with items already hanging in your closet.",
    badge: "Step 5: Confident Seasonal Wardrobe",
  },
];

const OCCASIONS_DATA = [
  {
    category: "Casual Autumn Outfits",
    subtitle: "Effortless weekend comfort and street style",
    description:
      "For weekend strolls, coffee meetups, and crisp autumn farmers markets, prioritize relaxed silhouettes with textural depth.",
    keyPieces: ["Oversized Cable Knits", "Straight-Leg Selvedge Denim", "Chunky Sole Loafers", "Suede Crossbody Bag"],
    stylingTip: "Balance a slouchy sweater with slim or straight-leg bottoms to keep proportions intentional and flattering.",
    src: "/outfits/cozy-weekend.jpeg",
    alt: "Casual autumn outfits with cozy knitwear and relaxed trousers",
  },
  {
    category: "Autumn Workwear & Office",
    subtitle: "Polished, professional, and transition-ready",
    description:
      "Navigate heated conference rooms and chilly commutes with tailored blazers, fine-gauge turtlenecks, and flowing trousers.",
    keyPieces: ["Double-Breasted Trench", "Fine Merino Turtleneck", "High-Waisted Wool Slacks", "Structured Leather Tote"],
    stylingTip: "Stick to a monochromatic palette of camel, beige, and cream for an instant quiet luxury aesthetic.",
    src: "/outfits/winter-office.jpeg",
    alt: "Autumn work outfits for women and men with tailored outerwear",
  },
  {
    category: "Fall Date Night Outfits",
    subtitle: "Warmth, romance, and nighttime elegance",
    description:
      "Rooftop cocktails or candlelit dinners call for tactile contrast — smooth leather over soft knits or silk slip skirts.",
    keyPieces: ["Ribbed Knit Midi Dress", "Oversized Leather Jacket", "Pointed Heeled Booties", "Gold Statement Accents"],
    stylingTip: "Mix warm textures like cashmere with sleek finishes like leather or satin to add visual intrigue.",
    src: "/outfits/restaurant-dinner.jpeg",
    alt: "Fall date night outfit ideas with layered chic textures",
  },
  {
    category: "Outdoor & Fall Travel",
    subtitle: "Weatherproof layers for foliage and getaways",
    description:
      "Stay shielded from brisk autumn winds during weekend getaways, road trips, and scenic hikes without sacrificing style.",
    keyPieces: ["Quilted Barn Jacket", "Heavyweight Flannel Overshirt", "Water-Resistant Boots", "Ribbed Cashmere Beanie"],
    stylingTip: "Choose breathable wool or thermal base layers underneath durable canvas or waxed outerwear.",
    src: "/inspiration/winter-street.jpg",
    alt: "Outdoor autumn clothing ideas with durable layered outerwear",
  },
];

const CAPABILITIES = [
  {
    title: "Personalized Autumn Recommendations",
    desc: "Cuts, silhouettes, and fabrics hand-selected specifically for your personal aesthetic and body proportions.",
  },
  {
    title: "AI Fall Outfit Generator",
    desc: "Intelligent algorithmic styling built on seasonal color theory, layering balance, and autumn fashion trends.",
  },
  {
    title: "Outfits for Every Occasion",
    desc: "From autumn weddings and corporate meetings to pumpkin patches and romantic date nights.",
  },
  {
    title: "Autumn Outfits for Women & Men",
    desc: "Dedicated styling logic tailored to women's and men's distinct seasonal silhouettes and wardrobe essentials.",
  },
  {
    title: "AI Virtual Try-On",
    desc: "Realistic preview projecting autumn outerwear, sweaters, and trousers onto your photo before you buy.",
  },
  {
    title: "Multi-Layer Exploration",
    desc: "Easily mix-and-match base layers, cardigans, trench coats, boots, and scarves across thousands of brands.",
  },
  {
    title: "Fall Fashion Inspiration",
    desc: "Import looks from Pinterest, Instagram, or street-style feeds and let Slidez find shoppable matching garments.",
  },
  {
    title: "Smart Shopping Assistance",
    desc: "Direct purchase guidance, style advice, and wardrobe gap analysis so you only buy pieces you will actually wear.",
  },
];

const RELATED_PAGES = [
  {
    label: "AI Outfit Generator",
    href: "/ai-outfit-generator",
    desc: "Generate complete outfits for any vibe, weather, or event in seconds.",
  },
  {
    label: "AI Fashion Stylist",
    href: "/ai-fashion-stylist",
    desc: "Create coordinated head-to-toe ensembles with an intelligent personal stylist.",
  },
  {
    label: "AI Personal Shopper",
    href: "/ai-personal-shopper",
    desc: "Find clothes you will actually love and eliminate online shopping uncertainty.",
  },
  {
    label: "AI Virtual Try-On",
    href: "/ai-virtual-try-on",
    desc: "See how clothes drape and look on your own photo before checkout.",
  },
];

const RECOMMENDED_BLOGS = [
  {
    title: "What to Wear in Autumn: Essential Guide",
    href: "/blog/what-to-wear-in-autumn",
    desc: "Master seasonal transition dressing with curated autumn wardrobe staples, layering formulas, and fabrics.",
  },
  {
    title: "Fall Outfit Ideas for Women: Chic Trends",
    href: "/blog/fall-outfit-ideas-for-women",
    desc: "Explore top autumn outfits for women, from quiet luxury trench coats to cozy knit midi dresses.",
  },
  {
    title: "Fall Outfit Ideas for Men: Layered Style",
    href: "/blog/fall-outfit-ideas-for-men",
    desc: "Discover masculine autumn essentials: corduroy, flannel overshirts, textured knits, and Chelsea boots.",
  },
  {
    title: "Autumn Work Outfits: Professional Style",
    href: "/blog/autumn-work-outfits",
    desc: "Polished cold-weather office attire that balances boardroom formality with warm seasonal comfort.",
  },
  {
    title: "Fall Date Night Outfits: Romantic & Warm",
    href: "/blog/fall-date-night-outfits",
    desc: "Elevated evening outfits combining textured knits, leather jackets, and sleek footwear for fall dates.",
  },
  {
    title: "How to Layer Clothes for Fall: Complete Guide",
    href: "/blog/how-to-layer-clothes-for-fall",
    desc: "Master the art of layering without adding bulk: proportions, base layers, and outerwear balance.",
  },
];

/* ── Page Component ───────────────────────────────────────────── */

export default function AIAutumnOutfitGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "AI autumn outfit generator",
          title: "AI Autumn Outfit Generator",
          subtitle: <>
              Discover stylish autumn outfit ideas and explore curated fall fashion outfits with Slidez&apos;s AI autumn outfit generator.
              <br className="hidden sm:inline" /> Create complete autumn outfit combinations, get seasonal fashion inspiration for women and men, and virtually try on clothes before you buy.
            </>,
          submitLabel: "Generate fall outfit",
        }}
      >
        <div className="ais sx">
          <Block>
            <Figure
              src="/autumn-outfit-hero.png"
              alt="AI Autumn Outfit Generator interface showing seasonal fashion recommendations"
              width={624}
              height={164}
            />
            <ul className="lks">
              <li><span>Curated Autumn Palettes</span></li>
              <li><span>Smart Weather Layering</span></li>
              <li><span>Virtual Try-On Included</span></li>
            </ul>
          </Block>

          <Block
            eyebrow="Personalized Seasonal Styling"
            title="Autumn Outfits That Match Your Style"
            lead="Autumn fashion is celebrated for its rich textures, deep color palettes, and cozy layers — but knowing how to combine them without feeling bulky or underdressed can be tricky. Slidez lets you share your personal style preferences, body silhouette, climate, and desired occasion to deliver curated autumn outfit recommendations tailored exclusively to you."
          >
            <Cards
              items={SAMPLE_AUTUMN_LOOKS.map((l) => ({
                title: l.title,
                img: l.src,
                alt: l.alt,
                tag: l.occasion,
                sub: `Vibe: ${l.vibe}`,
                chips: l.tags,
              }))}
            />
            <PointList items={AUTUMN_STYLE_SOLUTIONS} />
          </Block>

          <Block
            eyebrow="Intelligent Seasonal Fashion"
            title="Create Autumn Outfit Ideas With AI"
            lead="Unlock infinite autumn fashion inspiration powered by advanced artificial intelligence. Slidez combines seasonal trend forecasts, color science, multi-source outfit inspiration, and instant virtual try-on into one intuitive autumn outfit planner."
          >
            <Figure
              src="/autumn-outfit-features.png"
              alt="Slidez AI Autumn Outfit Generator features and interface preview"
              width={624}
              height={349}
            />
            <PointList
              items={[
              { title: "AI Autumn Wardrobe Planner", body: "Instead of spending hours rummaging through your closet or browsing online catalogs, tell Slidez your plan. The AI builds balanced head-to-toe combinations with knitwear, pants, coats, and boots in seconds." },
              { title: "Autumn Trends & Color Theory", body: "Infuse current seasonal aesthetics — quiet luxury wools, suede chore coats, pleated trousers, and deep autumn undertones (camel, terracotta, espresso, olive) — harmonized with your complexion." },
              { title: "Multi-Source Fall Inspiration", body: "Save street-style looks from Pinterest or Instagram and import them into Slidez. The AI breaks down each component and recommends exact or alternative items you can shop and wear." },
              { title: "Virtual Fitting Room", body: "Preview how heavy knitwear and long trench coats actually look on your body shape before purchasing. Realistic neural drape modeling eliminates sizing doubts." },
            ]}
            />
          </Block>

          <ToPrompt
            lead="Try typing a fall aesthetic or occasion to see how the AI Autumn Outfit Generator styles you:"
            label="Generate Autumn Look"
          />

          <Steps
            eyebrow="Simple 5-Step Process"
            title="How Slidez's AI Autumn Outfit Generator Works"
            lead="From describing what you are looking for to previewing complete looks in a virtual fitting room, here is how Slidez curates your seasonal wardrobe."
            steps={HOW_IT_WORKS_STEPS.map((s) => ({ title: s.title, body: s.body, tag: s.badge }))}
          />

          <Block
            eyebrow="Seasonal Versatility"
            title="Explore Autumn Outfits for Every Occasion"
            lead="Whether you need everyday casual autumn outfits, office-ready workwear, or romantic dinner looks, Slidez tailors every combination with seasonal warmth, texture balance, and dress code etiquette."
          >
            <Cards
              cols={OCCASIONS_DATA.length % 3 ? 2 : 3}
              wide
              items={OCCASIONS_DATA.map((o) => ({
                title: o.category,
                img: o.src,
                alt: o.alt,
                tag: o.subtitle,
                body: o.description,
                chipsLabel: "Key Autumn Staples",
                chips: o.keyPieces,
                note: (
                  <>
                    <b>Styling Tip:</b> <span>{o.stylingTip}</span>
                  </>
                ),
              }))}
            />
            <div className="ex-cta">
              <h3>Looking for Specific Autumn Fashion Inspiration?</h3>
              <p className="lead">Explore dedicated guides for men and women, date night outfits, smart workwear, and layering strategies.</p>
            </div>
            <Chips
              items={[
                { label: "Autumn Outfits for Women →", href: "/blog/fall-outfit-ideas-for-women" },
                { label: "Autumn Outfits for Men →", href: "/blog/fall-outfit-ideas-for-men" },
                { label: "What to Wear in Autumn →", href: "/blog/what-to-wear-in-autumn" },
              ]}
            />
          </Block>

          <Block
            eyebrow="Virtual Try-On Experience"
            title="Try Your Favorite Autumn Looks Before You Buy"
            lead="Heavy wool coats, oversized knit sweaters, and tailored trousers drape differently depending on height, shoulder width, and silhouette. Slidez lets you visualize recommended clothes directly on your photo so you can buy with zero fit uncertainty."
          >
            <Flow
              from={{
                step: "Step 1",
                title: "Choose Autumn Outfit Item",
                img: "/outfits/fitted-turtleneck.jpeg",
                alt: "Autumn knit turtleneck sweater",
                note: "Selected by AI Autumn Outfit Generator",
              }}
              engine={{ title: "AI Neural Try-On", note: "Drape, texture & proportion" }}
              to={{
                step: "Step 2",
                title: "See It On Your Body",
                img: "/models/brunette-woman.png",
                alt: "Virtual try-on model preview wearing autumn outfit",
                note: "Realistic fit, drape, and proportion",
              }}
            />
            <Stats
              items={[
                ["100% Free", "Unlimited autumn try-ons on iOS & Android"],
                ["< 5 Seconds", "Instant AI fabric drape & fit simulation"],
                ["Zero Buyer's Remorse", "Drastically reduce sizing return trips"],
              ]}
            />
          </Block>

          <Points
            eyebrow="Feature Highlights"
            title="Everything You Need to Plan Your Fall Style"
            lead="Slidez brings seasonal wardrobe planning, styling recommendations, and virtual try-on together into one effortless app."
            items={CAPABILITIES.map((c) => ({ title: c.title, body: c.desc }))}
          />

          <Cta
            large
            eyebrow="Get Started Free"
            title="Discover Your Autumn Style With Slidez"
            lead="Explore autumn outfit ideas, generate personalized fall wardrobe combinations, and virtually try on clothes in seconds. Free on iOS, Android, and web."
            label="Open Slidez App"
            href="/download"
            secondary={{ label: "Explore Virtual Try-On", href: "/ai-virtual-try-on" }}
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="Questions & Answers"
            title="Frequently Asked Questions"
            lead="Everything you need to know about using Slidez's AI autumn outfit generator, creating stylish combinations, and trying on seasonal looks virtually."
            items={faqSchema.mainEntity.map((f) => ({ q: f.name, a: f.acceptedAnswer.text }))}
          />

          <LinkRow eyebrow="Keep exploring" title="Explore More Slidez AI Tools" items={RELATED_PAGES} />
          <LinkRow eyebrow="On the blog" title="Recommended Autumn Fashion Guides" items={RECOMMENDED_BLOGS.map((b) => ({ label: b.title, href: b.href, desc: b.desc }))} />
        </div>
      </LandingShell>
    </>
  );
}
