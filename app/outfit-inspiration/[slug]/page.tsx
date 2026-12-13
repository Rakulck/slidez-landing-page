import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OutfitIdeasTemplate from "@/components/templates/OutfitIdeasTemplate";
import { createOutfitPageConfig, generateOutfitPageMetadata, type OutfitPageConfig } from "@/lib/outfit-pages";
import { BROWN_LEATHER_JACKET_SECTIONS } from "@/lib/curated-collections";
import { OUTFIT_INSPIRATION_SLUGS } from "@/lib/collections";
import { EXPLORE_ENABLED } from "@/lib/features";

/**
 * Garment-led collection pages. Only the slugs configured below exist; any other slug is a 404.
 * Preview only for now: on the live site no slug is generated, so every URL here returns 404 until
 * the page is approved to launch (see lib/curated-collections.ts for image approval).
 */

export const dynamicParams = false;
export const generateStaticParams = () => (EXPLORE_ENABLED ? OUTFIT_INSPIRATION_SLUGS.map((slug) => ({ slug })) : []);

const looksIn = (id: string) => BROWN_LEATHER_JACKET_SECTIONS.find((s) => s.id === id)!.looks;
const jeans = looksIn("brown-leather-jacket-with-jeans");
const tailored = looksIn("brown-leather-jacket-with-trousers-and-knits");

const brownLeatherJacket = createOutfitPageConfig("Brown Leather Jacket", {
  slug: "outfit-inspiration/brown-leather-jacket-outfits-men",
  title: "Brown Leather Jacket Outfits for Men | Slidez",
  description:
    "Eight ways to wear a brown leather jacket: with light and black jeans, wide trousers, knits and shirts. Real outfits with notes on what makes each one work.",
  keywords: ["brown leather jacket outfit men", "how to style a brown leather jacket", "leather jacket outfits for men", "Slidez AI Stylist"],
  ogTitle: "Brown Leather Jacket Outfits for Men | Slidez",
  ogDescription: "Real outfits built around a brown leather jacket, with the pairings that make them work.",
  heroH1: "Brown Leather Jacket Outfits for Men",
  heroSubtext:
    "See how a brown leather jacket works with jeans, trousers, knits and shirts, then describe your own plans and let Slidez AI build the look.",

  styleCards: [
    { label: "With light jeans", desc: jeans[0].caption, img: jeans[0].src, alt: jeans[0].alt },
    { label: "With black jeans", desc: jeans[2].caption, img: jeans[2].src, alt: jeans[2].alt },
    { label: "With a knit", desc: tailored[1].caption, img: tailored[1].src, alt: tailored[1].alt },
    { label: "With cream trousers", desc: tailored[2].caption, img: tailored[2].src, alt: tailored[2].alt },
  ],

  whatGoesWith: [
    { category: "Tops", body: "Keep what goes under the jacket plain: a white, cream or black tee, a fine knit, or a shirt left open at the collar. The jacket is the statement, so the layer beneath should not compete with it." },
    { category: "Bottoms", body: "Denim in any wash works: pale for a lighter feel, black for contrast. For something dressier, try wide or tailored trousers in cream, black or a second shade of brown." },
    { category: "Shoes", body: "Clean sneakers keep it casual, and leather boots or loafers dress it up. Match the shoe to the trousers rather than to the jacket." },
    { category: "Accessories", body: "A leather belt and a bag in a similar tone tie the look together. Sunglasses and a watch are enough; the jacket does the rest." },
  ],

  faqItems: [
    { q: "How do you style a brown leather jacket for men?", a: "Start with a simple base: a plain tee, a knit or an open-collar shirt underneath, with bottoms in a contrasting tone such as light or black denim, or cream and black trousers. Keep shoes simple and let the jacket be the one statement piece." },
    { q: "What color pants go with a brown leather jacket?", a: "Black, light-wash denim, cream and charcoal all work, as does brown on brown if you vary the shades. Very similar mid-tones can look flat, so aim for a clear contrast with the jacket." },
    { q: "Can you wear a brown leather jacket to dinner?", a: "Yes. Pair it with a black knit or a collared shirt and dark trousers, and finish with leather shoes or boots. The same jacket works for a casual day with jeans and sneakers." },
    { q: "Can Slidez style an outfit around my brown leather jacket?", a: "Tell the Slidez AI Stylist you want a look built around a brown leather jacket and where you are going. It suggests a complete outfit: top, bottoms, shoes and accessories." },
  ],

  relatedPages: [
    { label: "Date Night Outfit Ideas", href: "/date-night-outfit-ideas", desc: "Winter and casual looks for dinners and drinks.", img: "/outfits/restaurant-dinner.jpeg" },
    { label: "Winter Outfit Ideas", href: "/winter-outfit-ideas", desc: "Layered looks for cold weather.", img: "/outfits/winter-look.jpeg" },
    { label: "Outfit Ideas", href: "/outfit-ideas", desc: "Browse AI outfit ideas for any occasion.", img: "/outfits/rooftop-outfit.jpeg" },
    { label: "What to Wear", href: "/what-to-wear", desc: "Not sure where to start? Let AI decide.", img: "/outfits/oversized-white-tee.jpeg" },
  ],

  gallery: BROWN_LEATHER_JACKET_SECTIONS,
  galleryCta: { href: "/explore?q=brown+leather+jacket&a=men", label: "Search more leather jacket looks in Explore" },
});

const PAGES: Record<string, OutfitPageConfig> = {
  "brown-leather-jacket-outfits-men": brownLeatherJacket,
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const config = PAGES[(await params).slug];
  return config ? generateOutfitPageMetadata(config) : {};
}

export default async function Page({ params }: Props) {
  const config = PAGES[(await params).slug];
  if (!EXPLORE_ENABLED || !config) notFound();
  return <OutfitIdeasTemplate config={config} />;
}
