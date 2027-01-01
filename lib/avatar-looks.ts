/**
 * The outfits each hero avatar wears in the homepage's feature sections, looked
 * up by avatar ID (the hero's `${gender}-${look}`) and then by section.
 *
 * How We Style has no entry here: it keeps the hero's own look (HWS_LOOKS).
 */

export type AvatarId =
  | "w-office"
  | "w-errands"
  | "w-weekend"
  | "m-errands"
  | "m-office"
  | "m-weekend";

/** Vertical box of an outfit image, as fractions of the 420x650 figure slot. */
export type FigureBox = { top: number; height: number };

export type FeatureFigure = { src: string; alt: string; box?: FigureBox };

export type StylistTag = {
  side: "L" | "R";
  /** Dot position in the 1440x900 hero frame. */
  top: number;
  dotX: number;
  item: string;
  /** Only where there is a real product match. */
  brand?: string;
  logo?: string;
  /** Line length on the AI Stylist screen, when its short default lands the label on the figure. */
  aisLine?: number;
};

export type SharePiece = {
  name: string;
  src: string;
  brand?: string;
  /** [x, y, width, height] of the garment in `src`, when `src` is the whole outfit. */
  crop?: readonly [number, number, number, number];
};

export type ShareLook = {
  pieces: readonly [SharePiece, SharePiece, SharePiece];
  /** Where each piece's guide line ends, in the 1440x900 hero frame. */
  dots: readonly (readonly [number, number])[];
};

/** One AI Stylist example: an outfit, its garment markers and the prompt that asks for it. */
export type StylistExample = FeatureFigure & { prompt: string; tags: StylistTag[] };

export type AvatarLooks = {
  /** In the order of the occasion list: Weekend layers, Date night, Office casual. */
  stylist: readonly [StylistExample, StylistExample, StylistExample];
  /** With `look`, the example post and pieces come from `src` itself. */
  share: FeatureFigure & { look?: ShareLook };
  /** The Travel card this avatar previews in Explore. */
  travel?: FeatureFigure & { name: string };
};

/* ---------- placing the 512x1280 cutouts ---------- */

const CANVAS = { width: 512, height: 1280, head: 65, foot: 1251.5 };
const SLOT = { x: 510, y: 174, width: 420, height: 650 };

/**
 * `head` and `foot` are where the avatar's hero image puts them inside the slot.
 * Scaling each cutout to the same two lines keeps height and baseline unchanged
 * through the wipe.
 */
function placement(head: number, foot: number) {
  const k = (foot - head) / (CANVAS.foot - CANVAS.head);
  const top = foot - CANVAS.foot * k;
  const left = (SLOT.width - CANVAS.width * k) / 2;
  return {
    k,
    box: { top: top / SLOT.height, height: (CANVAS.height * k) / SLOT.height },
    /** Image pixels to hero frame coordinates. */
    point: (x: number, y: number) =>
      [Math.round(SLOT.x + left + x * k), Math.round(SLOT.y + top + y * k)] as const,
  };
}

/** [garment, side, dot x, dot y, x where the silhouette ends on that side] in image pixels. */
type TagSpec = readonly [string, "L" | "R", number, number, number];
/** [garment, dot x, dot y, thumbnail crop] in image pixels. */
type PieceSpec = readonly [string, number, number, readonly [number, number, number, number]];

type ExampleSpec = { prompt: string; alt: string; tags: readonly TagSpec[] };
type StylistSpec = { weekend: ExampleSpec; date: ExampleSpec; office: ExampleSpec };

type Spec = {
  head: number;
  foot: number;
  stylist: StylistSpec;
  share: { alt: string; pieces: readonly [PieceSpec, PieceSpec, PieceSpec] };
  travel: { name: string; alt: string };
};

/** An example whose image is a 512x1280 cutout placed by `placement`. */
function example(
  src: string,
  { k, box, point }: ReturnType<typeof placement>,
  { prompt, alt, tags }: ExampleSpec,
): StylistExample {
  return {
    src,
    alt,
    box,
    prompt,
    tags: tags.map(([item, side, x, y, edge]) => {
      const [dotX, top] = point(x, y);
      // long enough for the label to clear the figure
      const aisLine = Math.round(Math.max(40, Math.abs(edge - x) * k + 16));
      return { item, side, dotX, top, aisLine };
    }),
  };
}

function build(id: AvatarId, { head, foot, stylist, share, travel }: Spec): AvatarLooks {
  const place = placement(head, foot);
  const { box, point } = place;
  const src = (file: string) => `/avatar-looks/${id}/${file}.webp`;
  const shareSrc = src("04-share");
  const piece = ([name, , , crop]: PieceSpec): SharePiece => ({ name, src: shareSrc, crop });

  return {
    stylist: [
      example(src("stylist-weekend"), place, stylist.weekend),
      example(src("03-ai-stylist"), place, stylist.date),
      example(src("stylist-office"), place, stylist.office),
    ],
    share: {
      src: shareSrc,
      alt: share.alt,
      box,
      look: {
        pieces: [piece(share.pieces[0]), piece(share.pieces[1]), piece(share.pieces[2])],
        dots: share.pieces.map(([, x, y]) => point(x, y)),
      },
    },
    travel: { name: travel.name, src: src("06-explore"), alt: travel.alt, box },
  };
}

/* The first woman's Date night image fills the slot; these are her head and foot lines in it. */
const W_OFFICE = placement(27.5, 649);

export const AVATAR_LOOKS: Record<AvatarId, AvatarLooks> = {
  // The first woman: her original assets.
  "w-office": {
    stylist: [
      example("/avatar-looks/w-office/stylist-weekend.webp", W_OFFICE, {
        prompt: "Cozy layers for a Saturday coffee run",
        alt: "Dark green quilted jacket over a cream cable-knit sweater, straight-leg blue jeans, sneakers, a brown handbag and sunglasses",
        tags: [
          ["Quilted jacket", "R", 353, 407, 431],
          ["Cable-knit sweater", "L", 283, 453, 101],
          ["Straight-leg jeans", "R", 302, 781, 378],
        ],
      }),
      {
        src: "/hero-carousel/look_w_evening.webp",
        alt: "Burgundy satin maxi dress with a leg slit, black box clutch, strappy black heels and sunglasses",
        prompt: "Date night in a burgundy satin maxi dress.",
        tags: [
          {
            side: "R",
            top: 459,
            dotX: 752,
            aisLine: 72,
            item: "Satin maxi dress",
            brand: "Zara",
            logo: "/hero-carousel/onboarding_ai_stylist_brand.png",
          },
          {
            side: "L",
            top: 548,
            dotX: 633,
            aisLine: 60,
            item: "Box clutch",
            brand: "H&M",
            logo: "/hero-carousel/paywall_hm_logo.png",
          },
          {
            side: "L",
            top: 784,
            dotX: 704,
            aisLine: 60,
            item: "Strappy heels",
            brand: "Mango",
            logo: "/hero-carousel/paywall_mango_logo.png",
          },
        ],
      },
      example("/avatar-looks/w-office/stylist-office.webp", W_OFFICE, {
        prompt: "An ivory blazer for a day at the office",
        alt: "Ivory blazer over a black top, espresso wide-leg trousers, black loafers, a black handbag and sunglasses",
        tags: [
          ["Ivory blazer", "R", 366, 412, 420],
          ["Espresso trousers", "R", 287, 840, 381],
          ["Black handbag", "L", 122, 822, 72],
        ],
      }),
    ],
    share: {
      src: "/hero-carousel/look_w_leather.webp",
      alt: "Brown leather bomber jacket, cream crewneck knit, wide-leg blue jeans and brown leather boots",
    },
  },

  "w-weekend": build("w-weekend", {
    head: 30.5,
    foot: 641,
    stylist: {
      weekend: {
        prompt: "A denim jacket and a skirt for brunch",
        alt: "Denim jacket over a white tank, cream tiered midi skirt, tan ballet flats and a brown suede handbag",
        tags: [
          ["Denim jacket", "L", 154, 384, 115],
          ["Tiered midi skirt", "L", 238, 732, 102],
          ["Suede handbag", "R", 402, 818, 466],
        ],
      },
      date: {
        prompt: "Date night in a belted espresso blazer dress.",
        alt: "Espresso blazer dress with a gold-buckle belt, knee-high boots and a black handbag",
        tags: [
          ["Espresso blazer dress", "L", 140, 380, 112],
          ["Gold-buckle belt", "R", 270, 461, 405],
          ["Knee-high boots", "L", 215, 1040, 190],
        ],
      },
      office: {
        prompt: "A blue shirt and loafers for work",
        alt: "Light blue poplin shirt, navy wide-leg trousers with a brown belt, oxblood loafers and an oxblood handbag",
        tags: [
          ["Poplin shirt", "L", 231, 385, 113],
          ["Navy trousers", "R", 299, 753, 459],
          ["Oxblood loafers", "L", 266, 1212, 232],
        ],
      },
    },
    share: {
      alt: "Cherry cropped cardigan over a white tank, indigo wide-leg jeans and a red handbag",
      pieces: [
        ["Cherry cropped cardigan", 372, 360, [88, 245, 326, 408]],
        ["Indigo wide-leg jeans", 318, 690, [128, 480, 240, 300]],
        ["Red handbag", 385, 815, [335, 690, 112, 165]],
      ],
    },
    travel: {
      name: "Butter-yellow satin dress",
      alt: "Butter-yellow satin dress with a woven tote and tan sandals",
    },
  }),

  "w-errands": build("w-errands", {
    head: 26,
    foot: 646,
    stylist: {
      weekend: {
        prompt: "A bright cardigan for the weekend",
        alt: "Cobalt blue cardigan over a white T-shirt, cream wide-leg jeans, blue low-top sneakers and a navy handbag",
        tags: [
          ["Cobalt cardigan", "L", 176, 425, 93],
          ["Cream jeans", "R", 300, 793, 381],
          ["Low-top sneakers", "L", 243, 1212, 212],
        ],
      },
      date: {
        prompt: "Dinner in an emerald satin dress with gold accents.",
        alt: "Emerald satin one-shoulder dress with a gold clutch and gold sandals",
        tags: [
          ["Emerald satin dress", "R", 335, 640, 385],
          ["Gold clutch", "L", 125, 750, 88],
          ["Gold sandals", "R", 258, 1132, 300],
        ],
      },
      office: {
        prompt: "A tailored vest over a light knit for work",
        alt: "Burgundy tailored vest over an ivory knit, black wide-leg trousers, black pumps and a burgundy handbag",
        tags: [
          ["Burgundy vest", "R", 307, 398, 397],
          ["Ivory knit", "L", 258, 295, 121],
          ["Black trousers", "R", 296, 843, 380],
        ],
      },
    },
    share: {
      alt: "Camel trench coat over a striped knit, black trousers and black loafers",
      pieces: [
        ["Camel trench coat", 372, 345, [40, 230, 420, 525]],
        ["Striped knit", 292, 420, [200, 262, 156, 195]],
        ["Black trousers", 312, 690, [200, 560, 140, 175]],
      ],
    },
    travel: {
      name: "Halter vest & linen trousers",
      alt: "Ivory halter vest, wide-leg linen trousers, tan handbag and leather sandals",
    },
  }),

  "m-errands": build("m-errands", {
    head: 26,
    foot: 645.5,
    stylist: {
      weekend: {
        prompt: "A hoodie and jacket for a weekend walk",
        alt: "Olive chore jacket over an oatmeal hoodie, indigo jeans and white sneakers",
        tags: [
          ["Olive chore jacket", "R", 335, 401, 453],
          ["Oatmeal hoodie", "L", 263, 454, 69],
          ["Indigo jeans", "R", 306, 772, 376],
        ],
      },
      date: {
        prompt: "Style a burgundy knit polo for dinner.",
        alt: "Burgundy knit polo, black pleated trousers and black loafers",
        tags: [
          ["Burgundy knit polo", "L", 120, 400, 72],
          ["Black pleated trousers", "R", 330, 760, 380],
          ["Black loafers", "L", 222, 1205, 192],
        ],
      },
      office: {
        prompt: "A blazer and chinos for a team meeting",
        alt: "Navy blazer over a light blue Oxford shirt, khaki chinos and brown loafers",
        tags: [
          ["Navy blazer", "L", 155, 401, 77],
          ["Oxford shirt", "R", 246, 453, 465],
          ["Khaki chinos", "R", 306, 775, 379],
        ],
      },
    },
    share: {
      alt: "Navy varsity jacket over a white T-shirt, light-wash jeans and court sneakers",
      pieces: [
        ["Navy varsity jacket", 358, 360, [60, 230, 400, 420]],
        ["White T-shirt", 270, 480, [222, 430, 80, 100]],
        ["Light-wash jeans", 322, 760, [160, 615, 240, 300]],
      ],
    },
    travel: {
      name: "Sage linen shirt & shorts",
      alt: "Sage linen shirt over a white tank, ivory shorts and tan espadrilles",
    },
  }),

  "m-office": build("m-office", {
    head: 26,
    foot: 649,
    stylist: {
      weekend: {
        prompt: "A rust overshirt for a Saturday in town",
        alt: "Rust overshirt over a white T-shirt, black jeans and off-white sneakers, with sunglasses in hand",
        tags: [
          ["Rust overshirt", "L", 170, 419, 78],
          ["White T-shirt", "R", 276, 456, 470],
          ["Black jeans", "R", 300, 809, 383],
        ],
      },
      date: {
        prompt: "Dinner in a camel suit with a black knit.",
        alt: "Camel double-breasted blazer over a black mock neck, camel trousers and black loafers",
        tags: [
          ["Black mock neck", "R", 264, 290, 395],
          ["Double-breasted blazer", "L", 112, 430, 62],
          ["Camel trousers", "R", 306, 735, 385],
        ],
      },
      office: {
        prompt: "A half-zip and light trousers for work",
        alt: "Teal half-zip over a white shirt, ecru trousers and brown loafers, with sunglasses in hand",
        tags: [
          ["Teal half-zip", "R", 336, 410, 457],
          ["Ecru trousers", "R", 298, 812, 382],
          ["Brown loafers", "L", 260, 1218, 220],
        ],
      },
    },
    share: {
      alt: "Indigo denim jacket over a white T-shirt, sand chinos and white sneakers",
      pieces: [
        ["Indigo denim jacket", 374, 350, [62, 215, 394, 460]],
        ["White T-shirt", 282, 470, [240, 420, 64, 80]],
        ["Sand chinos", 332, 770, [150, 610, 240, 300]],
      ],
    },
    travel: {
      name: "Crochet polo & olive shorts",
      alt: "Ivory crochet polo, olive shorts and leather sandals",
    },
  }),

  "m-weekend": build("m-weekend", {
    head: 24.5,
    foot: 647.5,
    stylist: {
      weekend: {
        prompt: "A striped rugby shirt for the weekend",
        alt: "Navy Harrington jacket over a burgundy and cream striped rugby shirt, blue jeans, white sneakers and sunglasses",
        tags: [
          ["Harrington jacket", "R", 348, 420, 441],
          ["Striped rugby shirt", "L", 245, 495, 64],
          ["Blue jeans", "R", 313, 809, 386],
        ],
      },
      date: {
        prompt: "A navy suit for dinner, open collar and no tie.",
        alt: "Navy suit with an open-collar ivory shirt and black loafers",
        tags: [
          ["Ivory shirt", "R", 252, 380, 420],
          ["Navy suit jacket", "L", 122, 450, 88],
          ["Black loafers", "R", 325, 1215, 360],
        ],
      },
      office: {
        prompt: "A V-neck over a button-down for work",
        alt: "Brown V-neck sweater over a blue button-down, navy trousers, black loafers and sunglasses",
        tags: [
          ["V-neck sweater", "R", 344, 432, 440],
          ["Blue shirt", "L", 234, 279, 130],
          ["Navy trousers", "R", 316, 833, 388],
        ],
      },
    },
    share: {
      alt: "Tobacco suede jacket over a black knit, ecru jeans and Chelsea boots",
      pieces: [
        ["Tobacco suede jacket", 350, 350, [78, 215, 350, 400]],
        ["Black knit", 258, 485, [214, 430, 80, 100]],
        ["Ecru jeans", 310, 760, [135, 590, 230, 288]],
      ],
    },
    travel: {
      name: "Camp shirt & linen trousers",
      alt: "Striped camp shirt over a white tank, navy linen trousers and tan loafers",
    },
  }),
};
