/**
 * Curated outfit collections for the public outfit pages.
 *
 * Each look was picked by hand from the live Algolia `inspirations` index and its alt text and caption
 * were written against the actual photo, not taken from the generated draft (which, for some records,
 * lists only part of the outfit). The photos are Pinterest-hosted images from that index.
 *
 * `approval` is the gate for the live site: only "approved" looks are rendered there. Previews and local
 * development also show "pending" looks, so the page can be reviewed before anything goes public. Mark a
 * look "approved" only once its image is cleared for use (original, licensed or permissioned).
 */

export type CuratedLook = {
  /** The record id in the inspirations index. */
  id: string;
  src: string;
  /** Intrinsic size of `src`, so the grid reserves its space before the photo loads. */
  w: number;
  h: number;
  audience: "women" | "men";
  /** What is visible in the photo: garments, colors, fit, layering. */
  alt: string;
  /** The visible line under the photo: the occasion or one styling tip. */
  caption: string;
  approval: "pending" | "approved";
};

export type CuratedSection = {
  id: string;
  heading: string;
  intro: string;
  looks: CuratedLook[];
  /** A related link shown under this section's photos. */
  more?: { href: string; label: string };
};

const WINTER: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1084452785309362266", src: "https://i.pinimg.com/736x/e3/32/63/e332635362f20057977208ed17f8c812.jpg", w: 736, h: 1097, audience: "women",
    alt: "Burgundy ribbed turtleneck mini dress with black knee-high boots.",
    caption: "A knit mini dress and tall boots keep a winter dinner easy." },
  { id: "pin:e1_AfqPShxW5vK53BQC_nBfvsF4HCRw19YYS1J8KSQ2JkGeyY9MQhEFZw", src: "https://i.pinimg.com/736x/77/b3/af/77b3afa99e511eeb37a23ef4c322d8fd.jpg", w: 736, h: 1313, audience: "men",
    alt: "Burgundy velvet blazer over a white open-collar shirt, with black trousers and black loafers.",
    caption: "Velvet gives a dark tailored look some warmth for a holiday dinner." },
  { id: "pin:e1_AfqPShwyamrH5FomWfpQQBbeCIwxu91HxDdz2N7BfR8jxudUV3PA", src: "https://i.pinimg.com/736x/c1/7e/c5/c17ec5b00c84df70787b8f7d722c7018.jpg", w: 736, h: 1104, audience: "men",
    alt: "Burgundy velvet blazer over a black turtleneck, with black trousers and black loafers.",
    caption: "Keep the base black so the velvet blazer is the one rich color." },
  { id: "pin:e1_AfqPShxUxwui-b3q4qItizXT944a30B-4n9OMjaJKpb1bNWv51AnOw", src: "https://i.pinimg.com/736x/fa/be/2e/fabe2ea5430e1ca4705fa1a93801b1e1.jpg", w: 736, h: 1104, audience: "women",
    alt: "Black long coat over an emerald satin slip dress, with gold strappy heels.",
    caption: "A long black coat dresses a slip dress for a winter evening." },
  { id: "pin:e1_AfqPShzeByiVu2SBj6BWw0YXAo3Fl9ON1TVpcHtjNBLEjbid_Eml", src: "https://i.pinimg.com/736x/7c/7c/35/7c7c35d8082691b1dba7282e2aa7feed.jpg", w: 736, h: 1104, audience: "women",
    alt: "Beige teddy coat over a burgundy satin slip dress, with burgundy ankle boots.",
    caption: "A soft teddy coat takes the edge off a satin slip dress." },
  { id: "pin:e1_AfqPShzoOiLYwN-zLmAyQlFlyovhCZXlzdtr5jGf9tzhVnsEOLX4IA", src: "https://i.pinimg.com/736x/7f/69/1d/7f691dc529e83d5e4e91e1c291412df2.jpg", w: 736, h: 1317, audience: "men",
    alt: "Camel double-breasted coat over a black turtleneck, with dark grey trousers and black boots.",
    caption: "A long camel coat over black knitwear suits a walk to dinner." },
  { id: "pin:e1_AfqPShwRqvCQlSCnnS4Tz_NOOmtMPrBcJ92Jg6M1Aj1bE5QKYun5-w", src: "https://i.pinimg.com/736x/7a/a3/08/7aa308590763c48d1c18aa2d3cc37dbc.jpg", w: 736, h: 1104, audience: "women",
    alt: "Silver sequin blazer over a black top, with black trousers and black pointed heels.",
    caption: "Sequins on top and plain black below: dressed up without much effort." },
  { id: "pin:e1_AfqPShzY04BblLT41bWJ_jL5Es4eNWmhasVWFJDODm6TXcxNEsnGYg", src: "https://i.pinimg.com/736x/ba/0b/b4/ba0bb4a5b928ff3f47157122d681836c.jpg", w: 736, h: 1104, audience: "women",
    alt: "Black long-sleeve top with gold metallic wide-leg trousers and black pointed heels.",
    caption: "Metallic trousers and a plain black top make the statement for you." },
];

const CASUAL: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1126392556837492344", src: "https://i.pinimg.com/736x/b8/f4/c7/b8f4c7fe82c42b5927f954858cd3c02c.jpg", w: 576, h: 1021, audience: "women",
    alt: "Beige chunky cardigan over a burgundy top, with light-wash straight jeans and brown ankle boots.",
    caption: "A chunky cardigan and jeans for an easy dinner or coffee date." },
  { id: "pin:1099863540284321261", src: "https://i.pinimg.com/1200x/a1/e5/23/a1e52318ada3ed5403e33453d61e6213.jpg", w: 1023, h: 1537, audience: "women",
    alt: "Off-white one-shoulder top with light-wash flared jeans and a cream top-handle bag.",
    caption: "One-shoulder top and flared denim for drinks on a cool night." },
  { id: "pin:1109433689601208777", src: "https://i.pinimg.com/736x/d0/d0/42/d0d042f17eca13c78370ece4cb130f2d.jpg", w: 736, h: 1104, audience: "women",
    alt: "Brown cropped suede-look jacket over a burgundy top, with wide-leg jeans and a brown shoulder bag.",
    caption: "A cropped suede jacket makes simple jeans look planned." },
  { id: "pin:1103452346281423580", src: "https://i.pinimg.com/736x/38/6f/1f/386f1fb51f3237072c635a0df0549c9f.jpg", w: 736, h: 1104, audience: "women",
    alt: "Black leather jacket over a white top, with light-wash wide-leg jeans and a small black bag.",
    caption: "A leather jacket and light jeans keep a first date simple." },
  { id: "pin:1114992820272417388", src: "https://i.pinimg.com/736x/12/d2/50/12d2504ff392cd43d0e89c2d9ddebf3f.jpg", w: 735, h: 1105, audience: "men",
    alt: "Black linen shirt with beige pleated trousers and white sneakers.",
    caption: "Pleated linen trousers keep a black shirt relaxed." },
  { id: "pin:1143984742869420151", src: "https://i.pinimg.com/736x/bc/4e/4c/bc4e4cab988b60b81dfb8106c1bcbc17.jpg", w: 736, h: 1307, audience: "men",
    alt: "Olive button-up shirt with cream wide-leg trousers and white sneakers.",
    caption: "Olive and cream stay low-key for a casual dinner." },
  { id: "pin:765893480423472817", src: "https://i.pinimg.com/736x/24/94/55/24945532907e6f116a45f76cb26feed9.jpg", w: 736, h: 1318, audience: "men",
    alt: "Beige linen shirt with dark brown trousers and brown loafers.",
    caption: "Brown tailored trousers dress up a linen shirt for a café date." },
  { id: "pin:1054686806548463036", src: "https://i.pinimg.com/736x/eb/5d/ad/eb5dad6132c8ba8a2adf276b5c6c88ee.jpg", w: 736, h: 1104, audience: "men",
    alt: "Oversized light blue shirt with dark jeans and white sneakers, seated at a café table.",
    caption: "An oversized shirt and dark jeans for a relaxed daytime date." },
];

const pending = (looks: Omit<CuratedLook, "approval">[]): CuratedLook[] =>
  looks.map((l) => ({ ...l, approval: "pending" as const }));

export const DATE_NIGHT_SECTIONS: CuratedSection[] = [
  {
    id: "winter-date-night-outfits",
    heading: "Winter Date Night Outfits",
    intro: "Coats, velvet and satin for dinners and drinks in the cold.",
    looks: pending(WINTER),
  },
  {
    id: "casual-date-night-outfits",
    heading: "Casual Date Night Outfits",
    intro: "Easy denim, knits and linen for coffee dates, dinners and low-key nights.",
    looks: pending(CASUAL),
  },
];

/* ── /outfit-inspiration/brown-leather-jacket-outfits-men ─────────────────────────────────────── */

const LEATHER_JEANS: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1130122100279255850", src: "https://i.pinimg.com/736x/eb/16/0c/eb160c83b123458d45ca1885ea1ebc81.jpg", w: 736, h: 1307, audience: "men",
    alt: "Brown leather jacket over a cream tee, with light-wash baggy jeans and sneakers.",
    caption: "Light denim keeps a dark brown jacket from looking heavy." },
  { id: "pin:1080230660644274806", src: "https://i.pinimg.com/736x/1c/90/2b/1c902ba55b48c182d63f051e2cd4a6ef.jpg", w: 736, h: 1104, audience: "men",
    alt: "Dark brown leather jacket over a white tee, with pale baggy jeans and white sneakers.",
    caption: "A white tee and pale jeans let the jacket be the one dark piece." },
  { id: "pin:4591419937091066944", src: "https://i.pinimg.com/736x/af/9e/6c/af9e6cc25844095919c02113dfedc406.jpg", w: 730, h: 1086, audience: "men",
    alt: "Cognac leather bomber jacket over a black tee, with black jeans.",
    caption: "Black on black lets the warm brown leather stand out." },
  { id: "pin:1138073768371173122", src: "https://i.pinimg.com/736x/c7/d4/d5/c7d4d5e44a87b38101f3711dc6943270.jpg", w: 736, h: 1307, audience: "men",
    alt: "Dark brown leather jacket over a black tee, with wide black jeans and a black belt.",
    caption: "Wide black denim and a plain tee keep it relaxed." },
];

const LEATHER_TAILORED: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1087689747533891966", src: "https://i.pinimg.com/736x/af/0f/67/af0f67fa2a2617175234fe48ca2ce03e.jpg", w: 736, h: 1308, audience: "men",
    alt: "Dark brown leather jacket over a white open-collar shirt, with wide brown trousers, chunky black shoes and a brown bag.",
    caption: "A white shirt breaks up the brown layers." },
  { id: "pin:217791331978869873", src: "https://i.pinimg.com/736x/ee/b6/e4/eeb6e4e79de62b640ac477125da4d786.jpg", w: 736, h: 1308, audience: "men",
    alt: "Dark brown leather jacket over a black high-neck knit, with wide black trousers and black shoes.",
    caption: "A black knit underneath keeps the look sharp for dinner." },
  { id: "pin:4595712398505281664", src: "https://i.pinimg.com/736x/36/59/09/365909d934497e2d50382de56f255a7e.jpg", w: 736, h: 736, audience: "men",
    alt: "Worn-in brown leather jacket over a cream tee, with cream trousers.",
    caption: "Cream trousers lift a worn-in leather jacket." },
  { id: "pin:1097259896731905285", src: "https://i.pinimg.com/736x/0e/57/e0/0e57e0761fce0f36045395b3b2068891.jpg", w: 736, h: 1104, audience: "men",
    alt: "Dark brown leather jacket over a black tee, with dark brown wide trousers and brown loafers.",
    caption: "Brown trousers pick up the jacket's color for a tonal look." },
];

export const BROWN_LEATHER_JACKET_SECTIONS: CuratedSection[] = [
  {
    id: "brown-leather-jacket-with-jeans",
    heading: "Brown Leather Jacket with Jeans",
    intro: "Light, pale and black denim, each with a plain tee underneath.",
    looks: pending(LEATHER_JEANS),
  },
  {
    id: "brown-leather-jacket-with-trousers-and-knits",
    heading: "Brown Leather Jacket with Trousers and Knits",
    intro: "Wide and tailored trousers, a shirt or a knit: the dressier ways to wear it.",
    looks: pending(LEATHER_TAILORED),
  },
];

/* ── Office and Winter pages ─────────────────────────────────────────────────────────────── */

const BUSINESS_CASUAL: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1117877938784849258", src: "https://i.pinimg.com/736x/d3/e5/ff/d3e5ff1e0a641394bcc08ab25670c7e7.jpg", w: 736, h: 1104, audience: "women",
    alt: "Black knit polo with off-white trim, tucked into high-waisted off-white wide-leg trousers, with pointed-toe heels and a black bag.",
    caption: "A knit polo is a relaxed take on a work top." },
  { id: "pin:137148751152127988", src: "https://i.pinimg.com/736x/28/4d/af/284daf3036eddf1dfd11b4b4735e379a.jpg", w: 736, h: 920, audience: "women",
    alt: "Navy bow-neck blouse tucked into off-white wide-leg trousers, with a tan belt, tan pointed-toe heels and a quilted bag.",
    caption: "A tan belt and shoes warm up navy and off-white." },
  { id: "pin:1093952565771450104", src: "https://i.pinimg.com/736x/0d/69/4b/0d694b56bd1b20f24dae82bdfc11e683.jpg", w: 736, h: 1104, audience: "women",
    alt: "Blue and white striped button-down tucked into high-waisted white wide-leg trousers, with a brown leather belt and a brown bag.",
    caption: "Stripes and white trousers keep it crisp without a blazer." },
  { id: "pin:1054546069012058188", src: "https://i.pinimg.com/736x/05/8c/02/058c02ff864c577b43361666204409ae.jpg", w: 416, h: 538, audience: "women",
    alt: "White shirt under a beige sleeveless sweater, with navy wide-leg cropped trousers and beige flats.",
    caption: "A sweater vest adds a layer without the bulk of a cardigan." },
  { id: "pin:1005569423073813010", src: "https://i.pinimg.com/564x/a3/8a/2c/a38a2c2fa0d8b42b5a5ff4479b2dd4e8.jpg", w: 564, h: 885, audience: "women",
    alt: "Sage chunky cardigan worn open over an off-white ribbed top, with dark grey pleated wide-leg trousers.",
    caption: "Soft knitwear and pleated trousers for a slower office day." },
  { id: "pin:e1_AfqPShwPn8o7d1Jgq5ueIbRLLwvhvZJNuUf7abgRhFZkZoz7DeO37A", src: "https://i.pinimg.com/736x/d6/93/f2/d693f217db3fb7d5a2866fca0ed11beb.jpg", w: 736, h: 1308, audience: "women",
    alt: "Brown blazer worn open over a cream satin blouse, with high-waisted brown pleated trousers.",
    caption: "Two shades of brown look tailored without feeling stiff." },
  { id: "pin:e1_AfqPShx_IUmuSBRkkA9V-EffBpphyqdVIkynLSoC7yrIjfzeNYbX", src: "https://i.pinimg.com/736x/81/19/da/8119daae8e221ba31fffbe6b37e262d1.jpg", w: 736, h: 981, audience: "women",
    alt: "Olive double-breasted blazer over an off-white lace-trim camisole, with black pleated wide-leg trousers.",
    caption: "An olive blazer is an easy swap for black or navy." },
  { id: "pin:e1_AfqPShy8xRkd92XwDvQSK45I_cKR0coajAR4XL6Yq4647_YpVrZODA", src: "https://i.pinimg.com/736x/16/97/1f/16971f0a8c686eb65f69f592516cd085.jpg", w: 735, h: 984, audience: "women",
    alt: "Off-white blazer over a black camisole, with dark grey wide-leg trousers and black pointed heels.",
    caption: "An off-white blazer lightens dark trousers." },
];
const WINTER_COMMUTE: Omit<CuratedLook, "approval">[] = [
  { id: "pin:e1_AfqPShyAoGc2suzZBpIPh-OCCMB2nUqgWwB5EM29oSk5PeW3ZNHM", src: "https://i.pinimg.com/736x/be/0d/e0/be0de0badcaa5260b6c24baa014c0417.jpg", w: 735, h: 1105, audience: "women",
    alt: "Black hooded puffer over an off-white ribbed turtleneck, with matching off-white wide-leg knit trousers and beige shoes.",
    caption: "A matching knit set under a puffer keeps the commute simple." },
  { id: "pin:e1_AfqPShxeTrbwLj2xY0RPY4qQyLLpQm_DGKwPpnVo2W8J9w615u5P", src: "https://i.pinimg.com/736x/2f/a6/79/2fa679d605c41f132c02f779283a59d3.jpg", w: 736, h: 1104, audience: "women",
    alt: "Black long puffer coat over a pink turtleneck, with off-white wide-leg trousers and tan shearling-lined ankle boots.",
    caption: "A longer coat covers the walk between stops." },
  { id: "pin:874613190128847534", src: "https://i.pinimg.com/736x/27/7a/e8/277ae8ea3f23731360c5c38df611bd62.jpg", w: 736, h: 1451, audience: "men",
    alt: "Camel coat over a beige crew-neck sweater, with dark cuffed jeans, cognac oxfords and a dark grey scarf.",
    caption: "A camel coat and dark jeans suit the commute and the office." },
  { id: "pin:1095571046888946872", src: "https://i.pinimg.com/736x/91/53/55/9153555593c0fa08af01dc407f6b6623.jpg", w: 736, h: 1104, audience: "men",
    alt: "Boxy black hooded puffer over a grey hoodie, with dark grey jeans, black lug-sole boots and a grey scarf.",
    caption: "A puffer and lug-sole boots handle slush on the way in." },
];
const WINTER_WEEKEND: Omit<CuratedLook, "approval">[] = [
  { id: "pin:1107815208390880534", src: "https://i.pinimg.com/736x/7c/60/55/7c6055a03d56ad0347e06eaaf19d49b8.jpg", w: 736, h: 1104, audience: "women",
    alt: "Olive cropped puffer over a cream cable-knit turtleneck, with light blue wide-leg jeans, tan boots and a scarf.",
    caption: "A cropped puffer keeps wide jeans from getting lost." },
  { id: "pin:1101552390142991590", src: "https://i.pinimg.com/736x/02/50/7b/02507b0a3be474795f4b1c48ce020b6c.jpg", w: 736, h: 1104, audience: "women",
    alt: "Forest green puffer vest over a fair isle sweater, with purple corduroy trousers and tan lace-up boots.",
    caption: "A vest keeps your core warm and your arms free." },
  { id: "pin:242561129997209707", src: "https://i.pinimg.com/736x/15/28/d2/1528d28150341dab75f8c7242a274364.jpg", w: 736, h: 981, audience: "men",
    alt: "Off-white chunky knit cardigan over a mustard knit sweater, with blue jeans and an off-white beanie.",
    caption: "Two chunky knits in warm tones, with plain jeans." },
  { id: "pin:4574037116746813", src: "https://i.pinimg.com/736x/48/83/b7/4883b731c5aa6abf1b48aa7242e37cda.jpg", w: 736, h: 920, audience: "men",
    alt: "Brown shearling-lined jacket over an off-white cable-knit turtleneck, with tan chinos and dark brown lace-up boots.",
    caption: "A shearling jacket over cream knit for a walk in the snow." },
];
export const OFFICE_SECTIONS: CuratedSection[] = [
  {
    id: "business-casual-outfits-for-women",
    heading: "Business Casual Outfits for Women",
    intro: "Trousers, knitwear and blazers, put together into outfits you can wear to work.",
    looks: pending(BUSINESS_CASUAL),
    more: { href: "/blog/business-casual-dress-code", label: "Not sure what counts as business casual? Read the dress-code guide" },
  },
];

export const WINTER_SECTIONS: CuratedSection[] = [
  {
    id: "winter-commute-outfits",
    heading: "Winter Commute Outfits",
    intro: "Puffers and coats that handle the walk in and still look right when you arrive.",
    looks: pending(WINTER_COMMUTE),
  },
  {
    id: "winter-weekend-outfits",
    heading: "Winter Weekend Outfits",
    intro: "Chunky knits, vests and warm layers for time outside.",
    looks: pending(WINTER_WEEKEND),
    more: { href: "/date-night-outfit-ideas", label: "Dressing for a winter date? See winter date night outfits" },
  },
];
