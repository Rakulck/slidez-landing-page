import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Flow, Figure, Chips, ToPrompt } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata & SEO ───────────────────────────────────────────── */

const TITLE = "Travel Outfit Generator | Create Stylish Travel Looks with AI";
const DESCRIPTION =
  "Discover travel outfit ideas with Slidez. Explore personalized vacation looks, find clothes for different destinations, and virtually try on outfits before you travel.";
const CANONICAL = `${CANONICAL_BASE}/travel-outfit-generator`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "travel outfit generator",
    "travel outfit ideas",
    "travel outfits for women",
    "travel outfits for men",
    "AI travel outfit generator",
    "vacation outfit ideas",
    "travel clothing ideas",
    "airport outfit ideas",
    "comfortable travel outfits",
    "travel fashion inspiration",
    "outfits for vacation",
    "travel wardrobe planner",
    "holiday outfit ideas",
    "travel outfit combinations",
    "what to wear while travelling",
    "destination outfit ideas",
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
  name: "How Slidez's AI Travel Outfit Generator Works",
  description:
    "Follow these 5 simple steps to discover travel outfit ideas, plan stylish vacation combinations, and virtually try on outfits before you travel.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Tell Slidez What You're Looking For",
      text: "Share your travel destination, climate, trip duration, planned activities, and aesthetic preferences — from breezy beach resort linen to chic European city walking looks.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Get Personalized Travel Clothing Recommendations",
      text: "Slidez's AI analyzes destination weather, luggage space limits, and style preferences to generate coordinated travel outfits for women and men.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Explore & Refine Travel Outfit Combinations",
      text: "Compare multiple holiday outfit combinations, mix-and-match versatile capsule pieces, and adjust layers for warm days or breezy evenings.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Virtually Try On Travel Outfits on Yourself",
      text: "Use built-in AI virtual try-on to visualize drape, fit, and proportions of vacation dresses, linen sets, and airport outfits directly on your photo.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Pack Light and Travel With Complete Confidence",
      text: "Shop missing travel essentials using direct store links or recreate looks from your existing closet knowing every item coordinates seamlessly.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a travel outfit generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A travel outfit generator is an intelligent fashion tool powered by artificial intelligence that creates personalized travel outfit ideas and vacation clothing combinations. By analyzing your travel destination, planned activities, climate conditions, and personal style, it curates versatile, packable wardrobe combinations and allows you to virtually try them on before you pack or shop.",
      },
    },
    {
      "@type": "Question",
      name: "How can I generate travel outfit ideas using AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Generating travel outfit ideas on Slidez is effortless: simply type your destination and trip plans in natural language (such as '7 days in Italy in June with lots of walking' or 'relaxed beach resort vacation in Mexico'), choose a style chip, and Slidez instantly creates coordinated head-to-toe looks tailored to your body type and itinerary.",
      },
    },
    {
      "@type": "Question",
      name: "What should I wear when travelling?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "When traveling, prioritize breathable, wrinkle-resistant fabrics with comfortable stretch. The golden rule is smart layering: wear a soft breathable base layer (like a cotton tee or modal tank), an insulating mid-layer (like a cardigan or lightweight fleece), stretchy bottoms (like relaxed joggers or drawstring chinos), and supportive slip-on sneakers for easy airport security checks.",
      },
    },
    {
      "@type": "Question",
      name: "How do I choose outfits based on my travel destination?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "To choose outfits effectively, research your destination's daytime temperature swing, humidity, precipitation, and local cultural norms. For beach destinations, focus on lightweight natural linen and sun protection. For European cities, choose comfortable walking sneakers and smart-casual layers. Slidez automatically analyzes destination climates to recommend weather-appropriate outfits.",
      },
    },
    {
      "@type": "Question",
      name: "What are the best outfits for beach vacations?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Top beach vacation outfits combine breezy functionality with effortless resort style: (1) Breathable linen button-downs over swim trunks or tailored shorts, (2) Flowy floral maxi or slip dresses with woven straw totes and slide sandals, (3) Matching linen two-piece sets for seamless day-to-night transitions, and (4) Lightweight kimonos or crochet cover-ups with oversized sunglasses.",
      },
    },
    {
      "@type": "Question",
      name: "What should I wear for comfortable airport travel?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For comfortable airport outfits, focus on unrestricted mobility and temperature regulation. Pair high-waisted relaxed joggers or stretch trousers with a soft t-shirt, an oversized hoodie or cardigan, and cushioned slip-on sneakers. Avoid stiff fabrics and belts with heavy metal hardware, and carry a lightweight scarf that can double as a blanket on cold flights.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI suggest outfits based on my destination and weather?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez factors in local weather patterns, seasonal temperature ranges, and destination environments. Whether you are traveling to a humid tropical island, a rainy coastal city, or a chilly mountain retreat, the AI travel wardrobe planner recommends garments with appropriate breathability, insulation, and rain resistance.",
      },
    },
    {
      "@type": "Question",
      name: "Can I generate travel outfit ideas for men and women?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. Slidez provides dedicated AI styling logic for both women and men. It generates travel outfits tailored to men's vacation styles (linen shirts, performance chinos, resort polo shirts, travel sneakers) and women's holiday looks (sundresses, modular separates, versatile skirts, walkable heels), with distinct fit and silhouette guidance.",
      },
    },
    {
      "@type": "Question",
      name: "Can I virtually try on travel outfits before buying?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes! Slidez features advanced AI virtual try-on technology. Upload a photo of yourself or choose an avatar matching your body shape, and you can visualize recommended vacation dresses, linen sets, and airport layers directly on your silhouette with realistic draping, texture rendering, and fit proportions.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's travel outfit generator free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, Slidez's AI travel outfit generator is 100% free to use on iOS, Android, and web. You can generate unlimited destination outfit ideas, create travel wardrobe combinations, and virtually try on vacation clothes with zero subscription fees.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "AI Travel Outfit Generator", item: CANONICAL },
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
  name: "Slidez AI Travel Outfit Generator",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const SAMPLE_TRAVEL_LOOKS = [
  {
    title: "Breezy Resort Linen & Woven Accessories",
    occasion: "Tropical Vacation & Beach Resort",
    vibe: "Effortless, Breathable, Sun-Kissed",
    src: "/outfit-vacation.jpg",
    alt: "Travel outfits for women with airy linen resort wear and woven tote bag",
    tags: ["Linen Button-Down", "Breezy Trousers", "Straw Tote", "Slide Sandals"],
  },
  {
    title: "Tailored Chinos & Breathable Overshirt",
    occasion: "Travel Outfits for Men & Transit",
    vibe: "Relaxed, Functional, Sharp",
    src: "/outfit-weekend.jpg",
    alt: "Travel outfits for men with comfortable walking chinos and lightweight jacket",
    tags: ["Stretch Chinos", "Light Overshirt", "White Sneakers", "Minimalist Duffel"],
  },
  {
    title: "City Walking Layers & Supportive Sneakers",
    occasion: "European City Exploration",
    vibe: "Cosmopolitan, Practical, Polished",
    src: "/outfit-nyc.jpg",
    alt: "City exploration travel outfit ideas with comfortable sneakers and crossbody bag",
    tags: ["Structured Trench", "Cropped Denim", "Supportive Sneakers", "Crossbody Bag"],
  },
  {
    title: "Romantic Sunset Slip Dress & Strappy Mules",
    occasion: "Vacation Dinners & Nightlife",
    vibe: "Sleek, Romantic, Vacation Glam",
    src: "/outfits/rooftop-outfit.jpeg",
    alt: "Vacation outfit ideas for dinner with elegant evening slip dress",
    tags: ["Silk Midi Dress", "Block Heel Mules", "Gold Jewelry", "Mini Shoulder Bag"],
  },
];

const TRAVEL_STYLE_SOLUTIONS = [
  {
    title: "Destination Weather & Climate Layering",
    body: "From humid island mornings to brisk evening breezes, Slidez coordinates breathable base pieces and packable layers so you stay comfortable in changing climates.",
  },
  {
    title: "Capsule Mix-and-Match Versatility",
    body: "Pack less and wear more. Every recommended piece pairs with multiple items, creating dozens of stylish travel outfit combinations from just a carry-on bag.",
  },
  {
    title: "Wrinkle-Resistant & Packable Fabrics",
    body: "Slidez prioritizes low-maintenance textiles like linen blends, modal cotton, and performance stretch that emerge from your suitcase ready to wear.",
  },
  {
    title: "Cultural & Itinerary Etiquette",
    body: "From modest attire for historic landmarks and religious temples to chic resort dress codes, get outfits that match local customs and specific activities.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Tell Slidez Your Destination & Style Plans",
    body: "Describe where you're heading, your planned activities, the climate, or a specific vibe. Try prompts like '5-day trip to Lisbon with cobblestone walking' or 'relaxing Bali beach resort vacation'.",
    badge: "Step 1: Your Destination Prompt",
  },
  {
    step: "02",
    title: "Get Personalized Travel Clothing Recommendations",
    body: "The AI fashion stylist analyzes destination weather, silhouette comfort, and dress codes to assemble complete, coordinated vacation outfit ideas in seconds.",
    badge: "Step 2: AI Vacation Analysis",
  },
  {
    step: "03",
    title: "Explore Different Travel Outfit Combinations",
    body: "Easily swap individual pieces — test a linen button-up vs. a breezy knit, or switch walking sneakers for evening slide sandals with a single tap.",
    badge: "Step 3: Mix & Match Capsule Layers",
  },
  {
    step: "04",
    title: "Virtually Try On Travel Outfits on Yourself",
    body: "Upload your photo or pick an avatar to preview how vacation dresses, airport sets, and resort wear drape and fit your body before packing or buying.",
    badge: "Step 4: AI Virtual Fitting Room",
  },
  {
    step: "05",
    title: "Pack Light and Travel With Complete Confidence",
    body: "Shop exact pieces with direct brand links, or recreate the AI-generated travel outfit ideas using staples already in your wardrobe with zero overpacking.",
    badge: "Step 5: Stress-Free Packing",
  },
];

const DESTINATIONS_DATA = [
  {
    category: "Beach & Tropical Resort Outfits",
    subtitle: "Coastal relaxation and breezy island elegance",
    description:
      "For tropical escapes and beach vacations, prioritize ultra-breathable natural fibers, sun protection, and effortless transition from sand to seaside cafe.",
    keyPieces: ["Linen Button-Down Shirts", "Airy Crochet Cover-Ups", "Woven Straw Beach Tote", "Waterproof Slide Sandals"],
    stylingTip: "Choose 100% linen or lightweight poplin that keeps you cool under the sun and dries quickly after a swim.",
    src: "/outfits/beach-look.jpeg",
    alt: "Beach vacation outfit ideas with breezy linen and summer accessories",
  },
  {
    category: "City Exploration & Sightseeing",
    subtitle: "All-day walking comfort and cosmopolitan chic",
    description:
      "Navigating historic European cobblestones and cultural galleries calls for polished smart-casual outfits paired with supportive footwear.",
    keyPieces: ["Supportive White Sneakers", "Tailored Elastic-Waist Trousers", "Lightweight Trench Coat", "Anti-Theft Crossbody Bag"],
    stylingTip: "Pair structured outerwear with versatile neutral sneakers so you look sophisticated in photos without sore feet.",
    src: "/outfit-nyc.jpg",
    alt: "City sightseeing travel outfits for women and men with comfortable walking shoes",
  },
  {
    category: "Comfortable Airport & Transit Outfits",
    subtitle: "Wrinkle-free ease for flights, road trips & trains",
    description:
      "Conquer chilly airplane cabins and long travel days with cozy, flexible layers that look put-together when you step off the plane.",
    keyPieces: ["Relaxed Stretch Joggers", "Oversized Soft French Terry Hoodie", "Slip-On Cushion Sneakers", "Compact Travel Scarf"],
    stylingTip: "Wear your heaviest jacket and footwear during transit to save maximum suitcase weight and cabin luggage space.",
    src: "/outfit-casual.jpg",
    alt: "Comfortable airport outfit ideas with layered transit apparel",
  },
  {
    category: "Vacation Evening & Fine Dining Looks",
    subtitle: "Sunset cocktails, oceanfront dining and nightlife",
    description:
      "Elevate your vacation style for rooftop dinners, wine tastings, and romantic evenings with wrinkle-resistant silky fabrics and modular accessories.",
    keyPieces: ["Silk-Blend Slip Dress", "Unstructured Linen Blazer", "Comfortable Block Heels", "Gold Accent Jewelry"],
    stylingTip: "Pack statement jewelry and a bold lip color to instantly transform casual daytime linen pieces into glamorous evening looks.",
    src: "/outfits/rooftop-outfit.jpeg",
    alt: "Vacation outfit ideas for dinner with elegant evening slip dress and accessories",
  },
];

const CAPABILITIES = [
  {
    title: "Destination-Aware Recommendations",
    desc: "Cuts, fabrics, and silhouettes hand-selected specifically for your trip destination, local weather, and itinerary.",
  },
  {
    title: "AI Travel Outfit Generator",
    desc: "Intelligent algorithmic styling built on packing efficiency, versatile color palettes, and global fashion trends.",
  },
  {
    title: "Outfits for Every Destination",
    desc: "From European cobblestone walking tours and tropical Caribbean resorts to mountain weekend road trips.",
  },
  {
    title: "Travel Outfits for Women & Men",
    desc: "Dedicated styling logic tailored to women's and men's distinct travel silhouettes, fits, and capsule wardrobe essentials.",
  },
  {
    title: "AI Virtual Try-On Before Packing",
    desc: "Realistic preview projecting vacation dresses, linen sets, and transit layers directly onto your photo before you pack.",
  },
  {
    title: "Capsule Wardrobe Planning",
    desc: "Easily mix-and-match a compact set of tops, bottoms, layers, and shoes to unlock dozens of unique vacation looks.",
  },
  {
    title: "Travel Fashion Inspiration",
    desc: "Import vacation mood boards from Pinterest or Instagram and let Slidez find shoppable matching travel garments.",
  },
  {
    title: "Smart Packing Assistance",
    desc: "Direct retailer links, packing checklists, and suitcase gap analysis so you only bring clothes you will actually wear.",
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
    title: "What to Wear for Every Occasion: AI Style Guide",
    href: "/blog/what-to-wear-every-occasion-ai-guide",
    desc: "Master dress codes for vacations, airport transit, casual day trips, and upscale dinners.",
  },
  {
    title: "How to Build a Wardrobe Around Your Lifestyle",
    href: "/blog/build-a-wardrobe-around-your-lifestyle",
    desc: "Create versatile modular capsule wardrobes that pack light and travel effortlessly anywhere.",
  },
  {
    title: "How to Choose Clothes: Fit, Fabric & Silhouette",
    href: "/blog/how-to-choose-clothes-fit-fabric-silhouette",
    desc: "Select breathable, wrinkle-resistant travel fabrics that hold shape and keep you comfortable.",
  },
  {
    title: "What Colors Go Together in an Outfit",
    href: "/blog/what-colors-go-together-outfit",
    desc: "Master cohesive color harmony so all your travel tops and bottoms mix and match seamlessly.",
  },
  {
    title: "How to Match Clothes Like a Stylist",
    href: "/blog/how-to-match-clothes-like-a-stylist",
    desc: "Learn expert formulas for pairing textures, layers, and footwear for effortless holiday outfits.",
  },
  {
    title: "How to Layer Clothes: Pro Styling Tips",
    href: "/blog/how-to-layer-clothes-for-fall",
    desc: "Navigate chilly airplanes and variable destination weather with smart, lightweight layering.",
  },
];

/* ── Page Component ───────────────────────────────────────────── */

export default function AITravelOutfitGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "AI travel outfit generator",
          title: "AI Travel Outfit Generator",
          subtitle: <>
              Discover stylish travel outfit ideas and explore curated vacation outfit ideas with Slidez&apos;s AI travel outfit generator.
              <br className="hidden sm:inline" /> Create comfortable travel outfit combinations for any destination, get holiday outfit inspiration for women and men, and virtually try on clothes before you pack.
            </>,
          submitLabel: "Generate travel outfit",
        }}
      >
        <div className="ais sx">
          <Block>
            <Figure
              src="/travel-outfit-hero.png"
              alt="AI Travel Outfit Generator interface showing vacation fashion recommendations"
              width={624}
              height={164}
            />
            <ul className="lks">
              <li><span>Destination-Aware Outfits</span></li>
              <li><span>Comfortable Airport Looks</span></li>
              <li><span>Virtual Try-On Before Packing</span></li>
            </ul>
          </Block>

          <Block
            eyebrow="Personalized Destination Styling"
            title="Discover Travel Outfits That Match Your Destination"
            lead="Packing for a trip can be challenging: limited suitcase space, unpredictable weather, and different cultural dress codes often lead to overpacking unworn clothes. Slidez lets you share your destination, planned activities, personal aesthetic, and climate so you discover tailored travel clothing ideas and complete outfits for vacation tailored exclusively to you."
          >
            <Cards
              items={SAMPLE_TRAVEL_LOOKS.map((l) => ({
                title: l.title,
                img: l.src,
                alt: l.alt,
                tag: l.occasion,
                sub: `Vibe: ${l.vibe}`,
                chips: l.tags,
              }))}
            />
            <PointList items={TRAVEL_STYLE_SOLUTIONS} />
          </Block>

          <Block
            eyebrow="Intelligent Vacation Wardrobe"
            title="Create Your Perfect Travel Look With AI"
            lead="Unlock endless travel fashion inspiration powered by artificial intelligence. Slidez combines local destination climate data, packing space optimization, multi-source style inspiration, and virtual try-on into one intuitive travel wardrobe planner."
          >
            <Figure
              src="/travel-outfit-features.png"
              alt="Slidez AI Travel Outfit Generator features and interface preview"
              width={624}
              height={349}
            />
            <PointList
              items={[
              { title: "AI Travel Wardrobe Planner", body: "Instead of guessing what to pack, share your travel itinerary. The AI generates a modular capsule wardrobe of tops, bottoms, layers, and footwear that mix and match for every day of your trip." },
              { title: "Destination & Weather Intelligence", body: "Automatically adapts to temperature swings, humidity levels, and seasonal rainfall across global destinations, ensuring your vacation outfits keep you comfortable from arrival to departure." },
              { title: "Multi-Source Vacation Inspiration", body: "Save vacation looks from Pinterest, Instagram, or TikTok and import them into Slidez. The AI breaks down each ensemble and finds matching, shoppable travel clothing items." },
              { title: "AI Virtual Try-On Before Packing", body: "Preview how vacation dresses, linen sets, and airport outfits look on your silhouette before packing or buying. Realistic neural drape modeling eliminates fit doubts." },
            ]}
            />
          </Block>

          <ToPrompt
            lead="Try typing a travel destination or trip style to see how the AI Travel Outfit Generator styles you:"
            label="Generate Travel Look"
          />

          <Steps
            eyebrow="Simple 5-Step Process"
            title="How Slidez's Travel Outfit Generator Works"
            lead="From telling Slidez what you are looking for to previewing complete looks in a virtual fitting room, here is how Slidez curates your perfect travel wardrobe."
            steps={HOW_IT_WORKS_STEPS.map((s) => ({ title: s.title, body: s.body, tag: s.badge }))}
          />

          <Block
            eyebrow="Destination Versatility"
            title="Discover Travel Outfits for Every Destination"
            lead="Whether you need breezy beach vacation outfits, comfortable airport travel attire, chic European city looks, or sophisticated holiday dinners, Slidez coordinates every outfit with climate awareness and effortless style."
          >
            <Cards
              cols={DESTINATIONS_DATA.length % 3 ? 2 : 3}
              wide
              items={DESTINATIONS_DATA.map((o) => ({
                title: o.category,
                img: o.src,
                alt: o.alt,
                tag: o.subtitle,
                body: o.description,
                chipsLabel: "Key Travel Staples",
                chips: o.keyPieces,
                note: (
                  <>
                    <b>Styling Tip:</b> <span>{o.stylingTip}</span>
                  </>
                ),
              }))}
            />
            <div className="ex-cta">
              <h3>Looking for Specific Vacation Outfit Inspiration?</h3>
              <p className="lead">Explore dedicated style guides for packing light, color matching, dress codes, and smart seasonal layering.</p>
            </div>
            <Chips
              items={[
                { label: "What to Wear for Every Occasion →", href: "/blog/what-to-wear-every-occasion-ai-guide" },
                { label: "Build a Travel Capsule Wardrobe →", href: "/blog/build-a-wardrobe-around-your-lifestyle" },
                { label: "Best Travel Fabrics & Fit →", href: "/blog/how-to-choose-clothes-fit-fabric-silhouette" },
              ]}
            />
          </Block>

          <Block
            eyebrow="Virtual Try-On Experience"
            title="Try Your Travel Outfits Before You Buy"
            lead="Vacation dresses, airy linen separates, and airport transit layers drape differently depending on height and body silhouette. Slidez lets you visualize recommended travel clothing directly on your photo so you only pack and buy pieces you love."
          >
            <Flow
              from={{
                step: "Step 1",
                title: "Choose Travel Outfit Item",
                img: "/outfits/beach-look.jpeg",
                alt: "Vacation travel linen shirt and resort outfit",
                note: "Selected by AI Travel Outfit Generator",
              }}
              engine={{ title: "AI Neural Try-On", note: "Drape, fit & destination comfort" }}
              to={{
                step: "Step 2",
                title: "See It On Your Body",
                img: "/models/brunette-woman.png",
                alt: "Virtual try-on model preview wearing travel outfit",
                note: "Realistic fit, drape, and proportion",
              }}
            />
            <Stats
              items={[
                ["100% Free", "Unlimited vacation try-ons on iOS & Android"],
                ["< 5 Seconds", "Instant AI fabric drape & fit simulation"],
                ["Zero Overpacking", "Never pack clothes you won't end up wearing"],
              ]}
            />
          </Block>

          <Points
            eyebrow="Feature Highlights"
            title="Everything You Need to Plan Your Vacation Wardrobe"
            lead="Slidez brings destination wardrobe planning, outfit recommendations, and virtual try-on together into one effortless app."
            items={CAPABILITIES.map((c) => ({ title: c.title, body: c.desc }))}
          />

          <Cta
            large
            eyebrow="Get Started Free"
            title="Pack Less, Dress Better With Slidez"
            lead="Explore travel outfit ideas, generate personalized vacation wardrobe combinations, and virtually try on clothes in seconds. Free on iOS, Android, and web."
            label="Open Slidez App"
            href="/download"
            secondary={{ label: "Explore Virtual Try-On", href: "/ai-virtual-try-on" }}
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="Questions & Answers"
            title="Frequently Asked Questions"
            lead="Everything you need to know about using Slidez's AI travel outfit generator, planning vacation combinations, and trying on travel looks virtually."
            items={faqSchema.mainEntity.map((f) => ({ q: f.name, a: f.acceptedAnswer.text }))}
          />

          <LinkRow eyebrow="Keep exploring" title="Explore More Slidez AI Tools" items={RELATED_PAGES} />
          <LinkRow eyebrow="On the blog" title="Recommended Travel & Fashion Guides" items={RECOMMENDED_BLOGS.map((b) => ({ label: b.title, href: b.href, desc: b.desc }))} />
        </div>
      </LandingShell>
    </>
  );
}
