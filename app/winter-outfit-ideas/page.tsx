import { WINTER_SECTIONS } from "@/lib/curated-collections";
import type { Metadata } from "next";
import OutfitIdeasTemplate from "@/components/templates/OutfitIdeasTemplate";
import {
  createOutfitPageConfig,
  generateOutfitPageMetadata,
  UNSPLASH_BASE as U,
} from "@/lib/outfit-pages";

const config = createOutfitPageConfig("Winter", {
  title: "AI Winter Outfit Ideas: Smart Looks for Every Occasion",
  description:
    "Discover AI winter outfit ideas tailored to your style and occasion. Get personalized looks instantly and stay warm while looking stylish all season.",
  keywords: [
    "AI Winter Outfit Ideas",
    "AI Winter Outfit Generator",
    "Winter Outfit Ideas AI",
    "AI Winter Outfit Planner",
  ],
  ogTitle: "AI Winter Outfit Ideas: Smart Looks for Every Occasion",
  ogDescription:
    "Discover AI winter outfit ideas tailored to your style and occasion. Get personalized looks instantly and stay warm while looking stylish all season.",

  heroH1: "AI Winter Outfit Ideas",
  heroSubtext:
    "Stay stylish this season with AI winter outfit ideas tailored to your preferences. From coats and knits to boots, describe your occasion and let Slidez AI create the perfect winter look instantly.",

  styleCards: [
    {
      label: "Cozy Weekend",
      desc: "Warm, relaxed layers for errands and lazy weekends — comfort-first without looking like you gave up.",
      img: "/outfits/cozy-weekend.jpeg",
      alt: "Cozy winter weekend outfit idea from Slidez AI Stylist",
    },
    {
      label: "Winter Office Look",
      desc: "Polished cold-weather workwear — structured coats, turtlenecks, and tailored layers that still mean business.",
      img: "/outfits/winter-office.jpeg",
      alt: "Winter office outfit idea from Slidez AI Stylist",
    },
    {
      label: "Winter Date Night",
      desc: "Romantic and warm — long coats, velvet, and boots that make a cold night feel like an occasion.",
      img: "/outfits/winter-date.jpeg",
      alt: "Winter date night outfit idea from Slidez AI Stylist",
    },
    {
      label: "Snow Day Casual",
      desc: "Practical and still stylish — puffer coats, chunky knits, and warm boots that look like a choice, not an emergency.",
      img: "/outfits/snow-day-casual.jpeg",
      alt: "Snow day casual winter outfit from Slidez AI Stylist",
    },
  ],

  whatGoesWith: [
    {
      category: "Coats & Outerwear",
      body: "Your coat is the first thing people see in winter — it sets the entire tone. Slidez AI matches your outerwear to what's underneath, building a layered look with consistent silhouette and proportion.",
    },
    {
      category: "Knits & Layers",
      body: "Turtlenecks, chunky cardigans, and longline knits are the backbone of a winter wardrobe. Slidez suggests exactly which layer goes where without making the outfit feel bulky or overdone.",
    },
    {
      category: "Boots",
      body: "Winter footwear does heavy lifting — Chelsea boots, knee-highs, and lug-sole styles anchor the look while keeping you warm. Slidez picks boots that match both the outfit and the temperature.",
    },
    {
      category: "Accessories",
      body: "Scarves, beanies, and gloves can elevate or break a winter look. Slidez AI chooses cold-weather accessories that feel intentional — adding warmth without cluttering the outfit.",
    },
  ],

  faqItems: [
    {
      q: "What should I wear in winter to stay warm but look stylish?",
      a: "Layering is the key — start with a base layer, add a knit or sweatshirt, and finish with a structured coat. Slidez AI Stylist builds complete winter outfits with layering in mind, so you stay warm and look put-together.",
    },
    {
      q: "How do I layer winter outfits without looking bulky?",
      a: "The trick is to vary the weights and fits — a slim turtleneck under a relaxed coat looks balanced, while two oversized layers don't. Slidez considers proportion across every layer it suggests.",
    },
    {
      q: "What are the best winter outfit ideas for different occasions?",
      a: "Winter dressing varies a lot by occasion — a cozy weekend look is very different from a winter office outfit or a date night. Tell the Slidez AI Stylist your plans and it builds the right layered look for each one.",
    },
    {
      q: "Can I try winter outfits on with Slidez before buying?",
      a: "Yes. Slidez includes a virtual try-on feature so you can see exactly how a winter outfit looks on you before buying anything. Download the app on iOS or Android.",
    },
  ],

  whyAiStylistHeading: "Why Use AI for Winter Outfits",
  whyAiStylistBenefits: [
    {
      title: "Smart layering built in",
      desc: "Slidez plans coats, knits, and base layers together so you stay warm without looking bulky or mismatched.",
    },
    {
      title: "Season-ready in one prompt",
      desc: "Describe the temperature, occasion, or vibe — from snow days to winter date nights — and get a complete cold-weather look instantly.",
    },
    {
      title: "Preview layers on your photo",
      desc: "Virtual try-on lets you see how winter outfits drape and fit on your body before buying coats, boots, or knits online.",
    },
  ],

  gallery: WINTER_SECTIONS,
  galleryCta: { href: "/explore?q=winter+outfits", label: "See more winter looks in Explore" },

  relatedPages: [
    { label: "Outfit Ideas",            href: "/outfit-ideas",            desc: "Browse AI outfit ideas for any style or occasion.", img: "/outfits/rooftop-outfit.jpeg" },
    { label: "Date Night Outfit Ideas", href: "/date-night-outfit-ideas", desc: "Romantic evening looks, even in cold weather.",       img: "/outfits/restaurant-dinner.jpeg" },
    { label: "Office Outfit Ideas",     href: "/office-outfit-ideas",     desc: "Professional winter styles for the modern workplace.", img: "/outfits/winter-office.jpeg" },
    { label: "What to Wear",            href: "/what-to-wear",            desc: "Not sure where to start? Let AI decide.",              img: "/outfits/oversized-white-tee.jpeg" },
  ],
});

export const metadata: Metadata = generateOutfitPageMetadata(config);

export default function Page() {
  return <OutfitIdeasTemplate config={config} />;
}
