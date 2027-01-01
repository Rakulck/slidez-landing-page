import CuratedGallery from "@/components/sections/CuratedGallery";
import LandingShell from "@/components/templates/LandingShell";
import { Block, Points, Cta, Faq } from "@/components/sections/StylistSections";
import { Cards, Chips } from "@/components/sections/LandingBlocks";
import "@/components/sections/stylist-sections.css";
import {
  type OutfitPageConfig,
  sharedSoftwareAppSchema,
  generateFaqSchema,
  generateBreadcrumbSchema,
  generateWebPageSchema,
} from "@/lib/outfit-pages";

/* ── Shared section data (same on every outfit page) ─────────── */

const BENEFITS = [
  {
    title: "Instant outfit ideas",
    desc: "Type your occasion and get a complete outfit in seconds. No more decision fatigue standing in front of your wardrobe.",
  },
  {
    title: "Discover new combinations",
    desc: "AI uncovers pairings you'd never think of — mixing textures, proportions, and tones that just work together.",
  },
  {
    title: "Try styles before buying",
    desc: "Use Slidez virtual try-on to see exactly how an outfit looks on you before spending anything.",
  },
];

/* ── Template ─────────────────────────────────────────────────── */

export default function OutfitIdeasTemplate({ config }: { config: OutfitPageConfig }) {
  const faqSchema      = generateFaqSchema(config.faqItems);
  const breadcrumb     = generateBreadcrumbSchema(config.slug, config.heroH1);
  const webPageSchema  = generateWebPageSchema(config);

  return (
    <>
      {/* ── Page-level JSON-LD ──────────────────────────────── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sharedSoftwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }}
      />

      <LandingShell
        hero={{
          ariaLabel: `${config.heroH1} generator`,
          title: config.heroH1,
          subtitle: config.heroSubtext,
          submitLabel: "Style me",
        }}
      >
        <div className="ais sx">
          <Block
            id="ways-to-style"
            eyebrow="Style Guide"
            title="Ways to Style Your Outfit"
            lead="From everyday casual to special occasions — get instant outfit ideas for any moment."
          >
            <Cards
              items={config.styleCards.map(({ label, desc, img, alt }) => ({ title: label, body: desc, img, alt }))}
            />
          </Block>

          {config.gallery && <CuratedGallery sections={config.gallery} label={`${config.heroH1}: looks to try`} cta={config.galleryCta} />}

          <Points
            id="what-goes-with"
            eyebrow="Smart Pairings"
            title="What Goes With Your Outfit"
            lead="Slidez AI builds the full look around your starting point — from tops to accessories."
            items={config.whatGoesWith.map(({ category, body }) => ({ title: category, body }))}
          />

          <Points
            id="why-ai-stylist"
            eyebrow="Benefits"
            title={config.whyAiStylistHeading ?? "Why Use an AI Stylist"}
            items={(config.whyAiStylistBenefits ?? BENEFITS).map(({ title, desc }) => ({ title, body: desc }))}
          />

          <Cta
            large
            eyebrow="Virtual Try-On"
            title="Try With Slidez"
            lead="Get outfit ideas above, then see how they look on you. Slidez lets you virtually wear any look before you buy — free on iOS and Android."
            label="Download Slidez – Free"
            href="/download"
            leftImage="/ai-stylist/cta-left.webp"
            rightImage="/ai-stylist/cta-right.webp"
          />

          <Faq
            id="faq"
            eyebrow="Questions"
            title="FAQ"
            items={config.faqItems}
          />

          <Block
            id="popular-outfit-ideas"
            eyebrow="Browse by Style"
            title="Popular Outfit Ideas"
            lead="Find the perfect look for your occasion. Tap any style below to explore."
          >
            <Chips items={config.popularIdeas} />
          </Block>

          <Block id="related" eyebrow="More Style Guides" title="Related Pages">
            <Cards
              items={config.relatedPages.map(({ label, href, desc, img }) => ({ title: label, href, body: desc, img }))}
            />
          </Block>
        </div>
      </LandingShell>
    </>
  );
}
