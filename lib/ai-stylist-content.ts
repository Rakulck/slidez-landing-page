/**
 * Copy for /ai-stylist. The page UI and the JSON-LD both read from here so the
 * visible text and the structured data cannot drift apart.
 */

export const AI_STYLIST_STEPS = [
  {
    title: "Read the occasion and style",
    body: "Slidez takes its cues from your plans and the details you share, like the colors in a reference photo or the dress code in your prompt.",
  },
  {
    title: "Put the outfit together",
    body: "The stylist pairs colors, shapes, and layers into a complete look. A shorter jacket can balance wide-leg trousers, while a light knit can break up darker layers.",
  },
  {
    title: "Find the pieces you want",
    body: "See the recommended pieces together. Open an item to shop it directly with the retailer.",
  },
];

export const AI_STYLIST_WAYS_TO_START = [
  {
    title: "Describe your plans",
    body: "Tell Slidez what you’re dressing for. Add a dress code, a color you like, or a piece you want to build around.",
  },
  {
    title: "Browse outfit inspiration",
    body: "Find looks for work, date nights, and weekends in Explore. Pick one to get a shoppable outfit inspired by it.",
  },
  {
    title: "Share a look from another app",
    body: "Found an outfit on Instagram, Pinterest, TikTok, or Google Images? Share the outfit photo with Slidez or upload a screenshot to find pieces that help you recreate it.",
  },
];

/** Illustrative example shown on /ai-stylist. */
export const AI_STYLIST_EXAMPLE = {
  prompt: "“An old-money look for brunch on the Italian Riviera.”",
  model: {
    src: "/ai-stylist/brunch/model.webp",
    alt: "Woman in a black polo with a white collar, white wide-leg trousers, a brown belt and a brown leather bag",
  },
  pieces: [
    { name: "Contrast polo", image: "/ai-stylist/brunch/polo.webp", alt: "Black ribbed short-sleeve polo with a white collar and cuffs" },
    { name: "Leather bag", image: "/ai-stylist/brunch/bag.webp", alt: "Brown leather top-handle bag with a gold clasp" },
    { name: "Wide-leg trousers", image: "/ai-stylist/brunch/trousers.webp", alt: "White pleated wide-leg trousers" },
    { name: "Leather belt", image: "/ai-stylist/brunch/belt.webp", alt: "Brown leather belt with a gold buckle" },
  ],
  why: "The white collar picks up the trousers. A brown belt and matching bag soften the black-and-white contrast.",
};

/**
 * `links` name phrases inside `text` that should render as links. Phrases must
 * appear verbatim in `text`.
 */
export type AiStylistFaq = {
  q: string;
  text: string;
  links?: { phrase: string; href: string }[];
};

export const AI_STYLIST_FAQS: AiStylistFaq[] = [
  {
    q: "What should I type into the AI outfit generator?",
    text: "Start with the occasion and one detail you care about. Try “casual first date, black leather jacket, and shoes I can walk in.”",
  },
  {
    q: "Can I get outfit ideas for a specific dress code?",
    text: "Yes. Include the dress code in your prompt, such as business casual for work or smart casual for dinner. You can add colors, layers, or a piece you want to include.",
  },
  {
    q: "Can I share outfit inspiration from other apps?",
    text: "Yes. Share a supported photo post with Slidez, or upload a screenshot in the app. Slidez looks for pieces you can shop to recreate the outfit.",
  },
  {
    q: "Can I buy the clothing Slidez recommends?",
    text: "Yes. Open a recommended piece to see it on the retailer’s product page.",
  },
  {
    q: "Is Slidez free to try?",
    text: "Slidez is free to download, and you can try the AI outfit generator on the web. Some app features require a subscription.",
    links: [{ phrase: "AI outfit generator", href: "/ai-outfit-generator" }],
  },
  {
    q: "Can I see the outfit on my own photo?",
    text: "Yes. Use the virtual fitting room to preview a look on your photo.",
    links: [{ phrase: "virtual fitting room", href: "/virtual-fitting-room" }],
  },
];

export const AI_STYLIST_RELATED = [
  {
    label: "Outfit Ideas for Any Occasion",
    href: "/outfit-ideas",
    desc: "Browse looks for work, weekends, and nights out.",
  },
  {
    label: "Fall Date Night Outfits",
    href: "/blog/fall-date-night-outfits",
    desc: "Find looks for a casual first date, a dinner reservation, or an evening out.",
  },
];
