import LandingShell from "@/components/templates/LandingShell";
import { Block, PointList, Points, Steps, Cta, Faq, LinkRow } from "@/components/sections/StylistSections";
import { Cards, Stats, Flow, Figure, ToPrompt } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import type { Metadata } from "next";
import { CANONICAL_BASE, ASSETS_BASE_URL } from "@/lib/outfit-pages";

/* ── Metadata & SEO ───────────────────────────────────────────── */

const TITLE = "Virtual Fitting Room: Try Clothes On Virtually";
const DESCRIPTION =
  "Try clothes virtually with Slidez's AI virtual fitting room. See how outfits could look on you, explore new styles, and shop with more confidence.";
const CANONICAL = `${CANONICAL_BASE}/virtual-fitting-room`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "virtual fitting room",
    "virtual fitting room app",
    "virtual fitting room online",
    "virtual fitting room for clothes",
    "online virtual fitting room",
    "virtual clothes fitting room",
    "virtual try on clothes",
    "virtual try on app",
    "virtual try on online",
    "AI virtual fitting room",
    "AI fitting room",
    "digital fitting room",
    "virtual clothing try on",
    "virtual fashion fitting room",
    "try clothes virtually",
    "online clothes fitting room",
    "virtual shopping experience",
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
  name: "How Slidez's Virtual Fitting Room Works",
  description:
    "Follow these 5 steps to try clothes virtually, explore new outfits, and shop with confidence using Slidez's AI virtual fitting room.",
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Add Your Photo",
      text: "Upload a photo to create your personalized try-on experience. A clear selfie or full-body picture helps the AI match your proportions and posture.",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Choose a Clothing Item or Look",
      text: "Explore clothing and outfits you want to try. Pick items from curated collections or import pieces from any online store or inspiration board.",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Try It On Virtually",
      text: "See how the selected clothing or outfit could look on you. Slidez renders realistic drape, fit, textures, and lighting in seconds.",
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Explore Different Styles",
      text: "Try different clothes, combinations, and looks to compare your options. Mix-and-match tops, bottoms, outerwear, and accessories effortlessly.",
    },
    {
      "@type": "HowToStep",
      position: 5,
      name: "Shop With More Confidence",
      text: "Use what you see to make a more informed fashion shopping decision. Buy the styles you love with zero doubt about how they fit and look.",
    },
  ],
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a virtual fitting room?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A virtual fitting room is a digital fashion tool powered by artificial intelligence and computer vision that enables shoppers to try on clothes virtually before purchasing. It simulates how garments fit, drape, and look on a customer's specific photo or body silhouette, replacing static flat images with personalized try-on visualization.",
      },
    },
    {
      "@type": "Question",
      name: "How does a virtual fitting room work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A virtual fitting room analyzes a photo of the user along with digital images of apparel items. Deep learning models map the contours, posture, and dimensions of the person, realistic fabric physics simulate draping and folds, and neural rendering blends lighting and shadows to present an accurate preview of the garment on your body.",
      },
    },
    {
      "@type": "Question",
      name: "Can I try clothes on virtually before buying?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. With Slidez, you can try clothes on virtually before making any purchase online. Simply upload a picture of yourself and select any garment—from dresses and coats to tees and trousers—to instantly preview how it looks on your frame.",
      },
    },
    {
      "@type": "Question",
      name: "How does Slidez's AI virtual fitting room work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Slidez uses proprietary AI virtual try-on technology that accurately isolates clothing items and warps them photorealistically onto your uploaded photo. The AI respects your posture, body dimensions, and lighting conditions, providing an authentic representation of fit, proportion, and styling harmony.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use a virtual fitting room for clothes I find online?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez allows you to import clothing from any online store or social platform, including Zara, ASOS, Amazon, Instagram, and Pinterest. You can upload a screenshot or use the Slidez Chrome Extension to try on pieces directly from any product page.",
      },
    },
    {
      "@type": "Question",
      name: "Can I see how an outfit looks on me before buying it?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez specializes in complete outfit visualization. Beyond single items, you can assemble head-to-toe combinations—including tops, bottoms, outerwear, footwear, and accessories—and preview the entire coordinated ensemble on your photo.",
      },
    },
    {
      "@type": "Question",
      name: "Does a virtual fitting room replace trying clothes on in person?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "While an in-person fitting room lets you physically feel fabric stretch and weight, a virtual fitting room solves the biggest challenge of online shopping: visual uncertainty. It gives you an immediate, realistic preview of style, color complement, and silhouette proportions without visiting a brick-and-mortar store or ordering multiple sizes to return.",
      },
    },
    {
      "@type": "Question",
      name: "Can I try different clothing styles virtually?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. You can experiment with hundreds of aesthetics—from streetwear and quiet luxury to minimalist business casual, festival party looks, and seasonal winter layering. The virtual fitting room gives you total freedom to test bold styles risk-free.",
      },
    },
    {
      "@type": "Question",
      name: "Can Slidez help me find clothes after trying them on virtually?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez connects recommended outfits and virtual try-on items directly to purchasing links from partner brands and retailers, allowing you to easily buy the exact pieces that looked great on you.",
      },
    },
    {
      "@type": "Question",
      name: "Is Slidez's virtual fitting room free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Slidez's AI virtual fitting room is 100% free to use on iOS and Android. You can upload photos, generate outfit styling, and virtually try on clothes without requiring a paid subscription or hidden fees.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: CANONICAL_BASE },
    { "@type": "ListItem", position: 2, name: "Virtual Fitting Room", item: CANONICAL },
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
  name: "Slidez Virtual Fitting Room",
  applicationCategory: "LifestyleApplication",
  operatingSystem: "iOS, Android, Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description: DESCRIPTION,
  url: CANONICAL,
};

/* ── Content Data ─────────────────────────────────────────────── */

const PROBLEM_VS_SOLUTION = [
  {
    type: "problem",
    title: "Standard Online Clothes Shopping",
    points: [
      "Flat studio catalog photos that hide how garments drape",
      "Mannequins and pinned clothes that create deceptive silhouettes",
      "Guessing whether a color or cut actually complements your complexion",
      "Buying multiple sizes only to deal with returns, post office runs, and refund delays",
    ],
  },
  {
    type: "solution",
    title: "Slidez AI Virtual Fitting Room",
    points: [
      "Photorealistic virtual try-on tailored directly to your own body photo",
      "True-to-life fabric physics showing natural drape, folds, and proportions",
      "Test complete head-to-toe outfits before spending a single dollar",
      "Shop with genuine confidence, zero sizing anxiety, and drastically fewer returns",
    ],
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Add Your Photo",
    body: "Upload a photo to create your personalized try-on experience. A standard selfie or full-body photo helps the AI map your body proportions accurately.",
    badge: "Step 1: Your Profile",
  },
  {
    step: "02",
    title: "Choose a Clothing Item or Look",
    body: "Explore clothing and outfits you want to try. Pick from trending aesthetics or import any piece you discover across the web.",
    badge: "Step 2: Garment Selection",
  },
  {
    step: "03",
    title: "Try It On Virtually",
    body: "See how the selected clothing or outfit could look on you. Slidez AI fits the garment seamlessly with realistic lighting and texture rendering.",
    badge: "Step 3: Neural Fitting",
  },
  {
    step: "04",
    title: "Explore Different Styles",
    body: "Try different clothes, combinations, and looks to compare your options. Swap colors, test layers, and experiment with new fashion vibes.",
    badge: "Step 4: Style Exploration",
  },
  {
    step: "05",
    title: "Shop With More Confidence",
    body: "Use what you see to make a more informed fashion shopping decision. Check out knowing exactly how the outfit flatters your body.",
    badge: "Step 5: Confident Checkout",
  },
];

const STYLE_SHOWCASE = [
  {
    title: "Casual Street Style",
    vibe: "Relaxed & Contemporary",
    desc: "Test wide-leg denim, vintage tees, and statement sneakers with balanced street proportions.",
    src: "/inspiration/casual-men.jpg",
    tag: "Weekend Wear",
  },
  {
    title: "Chic Date Night",
    vibe: "Sleek & Elevated",
    desc: "Visualize tailored blazers, silk slip dresses, and sophisticated accessories before dinner.",
    src: "/inspiration/party.jpg",
    tag: "Evening Out",
  },
  {
    title: "Smart Office Tailoring",
    vibe: "Polished & Professional",
    desc: "Pair crisp trousers, structured shirts, and minimalist knitwear suited for boardroom meetings.",
    src: "/inspiration/black-dress.jpg",
    tag: "Workday Chic",
  },
  {
    title: "Seasonal Autumn Layering",
    vibe: "Cozy & Textured",
    desc: "Experiment with trench coats, chunky cardigans, and wool scarves to perfect cold-weather layers.",
    src: "/inspiration/winter-street.jpg",
    tag: "Winter Warmth",
  },
];

const CAPABILITIES = [
  {
    title: "AI virtual fitting room",
    desc: "State-of-the-art computer vision algorithms render clothes naturally on your photo in seconds.",
  },
  {
    title: "Virtual try-on for clothes",
    desc: "Preview tops, dresses, coats, pants, and accessories with realistic drape, texture, and silhouette.",
  },
  {
    title: "Personalized outfit visualization",
    desc: "See how complete coordinated ensembles look directly on your frame rather than an unfamiliar runway model.",
  },
  {
    title: "Clothing recommendations",
    desc: "Receive smart garment suggestions that harmonize with your body silhouette, skin tone, and existing closet.",
  },
  {
    title: "AI fashion styling",
    desc: "Get expert styling formulas that balance proportions, color temperatures, and occasion requirements.",
  },
  {
    title: "Outfit ideas for different occasions",
    desc: "Browse and try looks curated for weddings, job interviews, parties, weekend coffee runs, and vacations.",
  },
  {
    title: "Try clothes before buying",
    desc: "Protect your shopping budget and eliminate buyer's remorse by confirming styles before you spend.",
  },
  {
    title: "Explore clothing from different sources",
    desc: "Import clothes from Instagram, Pinterest, or any fashion retailer website directly into your fitting room.",
  },
  {
    title: "Discover new styles",
    desc: "Safely test aesthetics you've always wanted to try without making costly impulse purchase mistakes.",
  },
  {
    title: "Shop with more confidence",
    desc: "Eliminate sizing hesitation, order the pieces you genuinely love, and enjoy clothes you'll actually wear.",
  },
];

const RELATED_PAGES = [
  {
    label: "AI Virtual Try-On",
    href: "/ai-virtual-try-on",
    desc: "Learn how AI virtual try-on works and why smart online shoppers use it.",
  },
  {
    label: "Try On from Anywhere",
    href: "/try-on-from-anywhere",
    desc: "Import clothing items from Instagram or any retail site and try them on.",
  },
  {
    label: "AI Personal Shopper",
    href: "/ai-personal-shopper",
    desc: "Get tailored fashion recommendations and find clothes matching your personal taste.",
  },
  {
    label: "AI Outfit Generator",
    href: "/ai-outfit-generator",
    desc: "Instantly create coordinated outfits from style prompts or uploaded photos.",
  },
  {
    label: "AI Clothes Recommender",
    href: "/ai-clothes-recommender",
    desc: "Discover new garments that match your style, body silhouette, and closet.",
  },
  {
    label: "What to Wear",
    href: "/what-to-wear",
    desc: "Get personalized styling recommendations for any occasion in seconds.",
  },
];

const RECOMMENDED_BLOGS = [
  {
    title: "Virtual Try-On vs Traditional Online Shopping",
    href: "/blog/virtual-try-on-vs-online-shopping",
    desc: "Why visualizing clothes on your own body is changing online retail forever.",
  },
  {
    title: "How to Style New Clothes Before You Buy Them Online",
    href: "/blog/style-new-clothes-before-you-buy-online",
    desc: "Step-by-step methods to test out new pieces virtually and make confident purchases.",
  },
  {
    title: "How to Stop Buying Clothes You Never Wear",
    href: "/blog/how-to-stop-buying-clothes-you-never-wear",
    desc: "Actionable styling strategies to curb impulse purchases and build a high-utility wardrobe.",
  },
  {
    title: "How AI Helps Find Clothes That Suit You",
    href: "/blog/how-ai-helps-find-clothes-that-suit-you",
    desc: "Explore how machine learning analyzes body proportions, color harmony, and style preferences.",
  },
];

/* ── Page Component ───────────────────────────────────────────── */

export default function VirtualFittingRoomPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />

      <LandingShell
        hero={{
          ariaLabel: "Virtual fitting room",
          title: "Virtual Fitting Room for Online Clothes Shopping",
          subtitle: (
          <>
            Slidez provides an AI virtual fitting room that lets you virtually try on clothes, explore different looks, and visualize full outfits before you buy online.{" "}
            Upload your photo, test garments from any store, and discover styles that flatter your body with complete confidence.
          </>
        ),
          submitLabel: "Try on clothes",
          prompts: [
            "Try on a minimalist linen shirt with tailored trousers",
            "Style an oversized blazer for a chic date night",
            "Virtually try on a vintage leather bomber jacket",
            "Explore casual street style with wide-leg jeans and sneakers",
          ],
        }}
      >
        <div className="ais sx">
          <Block
            eyebrow="Eliminate Online Shopping Uncertainty"
            title="See How Clothes Could Look on You Before You Buy"
            lead="The biggest frustration with online clothing shopping is that flat retailer photos and hanger shots don't make it easy to imagine how a piece will actually look on your body. Slidez transforms the shopping experience: visualize clothing, drape, and complete outfits on your own photo before making a purchase."
          >
            <PointList
              items={PROBLEM_VS_SOLUTION.map((p) => ({
                title: p.title,
                body: (
                  <ul>
                    {p.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                ),
              }))}
            />
            <Flow
              eyebrow="Try-On Preview Flow"
              title="From Product Shot to Real Fit Preview"
              from={{
                step: "Product",
                title: "Online Clothing Item",
                img: "/outfits/oversized-white-tee.jpeg",
                alt: "Clothing item to try on virtually",
                note: "From Zara, ASOS, or anywhere",
              }}
              engine={{ title: "AI Neural Fitting", note: "Maps drape & body contours" }}
              to={{
                step: "Result",
                title: "Virtual Fitting On You",
                img: "/models/brunette-woman.png",
                alt: "Virtual fitting room result on model",
                note: "Realistic fit, drape, and lighting",
              }}
            />
            <Stats
              items={[
                ["Zero Guesswork", "Know how the cut looks on your frame"],
                ["< 3 Seconds", "Instant AI generation with no wait times"],
                ["Fewer Returns", "Shop online with total purchase certainty"],
              ]}
            />
          </Block>

          <Block
            eyebrow="Inspiration Into Reality"
            title="Turn Any Clothing Inspiration Into a Look You Can Try"
            lead="Found an eye-catching piece on Instagram, Pinterest, or a fashion blog? Slidez allows you to bring any clothing or outfit inspiration into the virtual fitting room and explore it with realistic try-on. Experiment with individual pieces, swap colors, and assemble full outfits effortlessly."
          >
            <Figure
              src="/images/virtual-fitting-room/image2.png"
              alt="Create Your Own Style With AI - Slidez Virtual Fitting Room"
              width={624}
              height={349}
              caption="Prompt-driven AI stylist and virtual try-on engine in action"
            />
            <PointList
              items={[
              { title: "Import from Any Source", body: "Upload screenshots from social media or use our Chrome Extension to import clothes directly from product pages." },
              { title: "Mix & Match Separates", body: "Pair an imported coat with pants already in your closet to see how new garments fit into your rotation." },
              { title: "Head-to-Toe Harmony", body: "AI suggests the ideal footwear, accessories, and outerwear to complete whatever statement piece you choose." },
            ]}
            />
          </Block>

          <ToPrompt lead="Try the virtual fitting room prompt engine right here:" label="Virtually try on" />

          <Steps
            eyebrow="Simple 5-Step Process"
            title="How Slidez's Virtual Fitting Room Works"
            lead="Trying clothes on virtually is quick, seamless, and accurate. Follow these 5 steps to visualize your dream outfits before buying."
            steps={HOW_IT_WORKS_STEPS.map((s) => ({ title: s.title, body: s.body, tag: s.badge }))}
          />

          <Block
            eyebrow="Limitless Style Testing"
            title="Try Different Looks Before You Shop"
            lead="Why limit yourself to a single style? Experiment with different clothing styles, colors, silhouettes, and outfit combinations before deciding what to purchase. Compare how a relaxed street vibe stacks up against tailored elegance on your own body."
          >
            <Cards
              cols={STYLE_SHOWCASE.length % 3 ? 4 : 3}
              items={STYLE_SHOWCASE.map((s) => ({
                title: s.title,
                img: s.src,
                tag: s.tag,
                sub: `Vibe: ${s.vibe}`,
                body: s.desc,
                note: "Virtual Try-On Result",
              }))}
            />
            <Figure
              src="/images/virtual-fitting-room/image3.png"
              alt="Open Slidez AI Stylist - Virtual Try-On Fitting Room"
              width={624}
              height={409}
            />
            <div className="ex-cta">
              <h3>Ready to Try On Your Outfits?</h3>
              <p className="lead">Upload your photo, generate outfits with our AI Stylist, and virtually try clothes before checkout.</p>
              <a className="btn" href="/download">Open Slidez Virtual Fitting Room</a>
            </div>
          </Block>

          <Points
            eyebrow="Key Capabilities"
            title="Everything You Need for a Better Virtual Shopping Experience"
            lead="Slidez combines realistic garment simulation, intelligent styling algorithms, and multi-store compatibility to deliver the ultimate online clothes fitting room."
            items={CAPABILITIES.map((c) => ({ title: c.title, body: c.desc }))}
          />

          <Cta
            large
            eyebrow="Free to Use Forever"
            title="Try Any Outfit Virtually Right Now"
            lead="Take the guesswork out of fashion shopping. Try on clothes virtually with Slidez, explore trending outfit ideas, and checkout with total fit certainty. Free on iOS and Android."
            label="Download Slidez Free"
            href="/download"
            secondary={{ label: "Explore Virtual Try-On Guide", href: "/ai-virtual-try-on" }}
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            eyebrow="Questions & Answers"
            title="Frequently Asked"
            lead="Got questions about virtual fitting rooms and trying on clothes online? Here are answers to the most common inquiries."
            items={faqSchema.mainEntity.map((f) => ({ q: f.name, a: f.acceptedAnswer.text }))}
          />

          <LinkRow eyebrow="Keep exploring" title="Explore More Slidez AI Tools" items={RELATED_PAGES} />
          <LinkRow eyebrow="On the blog" title="Recommended Fashion Guides" items={RECOMMENDED_BLOGS.map((b) => ({ label: b.title, href: b.href, desc: b.desc }))} />
        </div>
      </LandingShell>
    </>
  );
}
