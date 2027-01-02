"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type Ref,
} from "react";
import Link from "next/link";
import { BROWSE_HREF, EXPLORE_FEED_ENABLED } from "@/lib/features";
import { AVATAR_LOOKS, type AvatarId, type FigureBox } from "@/lib/avatar-looks";
import { boxStyle, useFigureWipe, watchDecode } from "./outfit-image";
import "./explore-stage.css";

type Gender = "w" | "m";

export const EXPLORE_COPY = {
  eyebrow: "EXPLORE",
  title: "Find Your Next Look.",
  desc: "Pick an outfit to preview it on the model.",
  cta: "Explore outfits",
} as const;

export type ExploreLook = {
  id: string;
  name: string;
  /** Card photo. */
  src: string;
  /** Describes the card photo. */
  alt?: string;
  /** Card height in the desktop columns. */
  h: number;
  /**
   * Cutout for the centre stage. With one, the card previews the outfit on the
   * model; without one, `id` is a /explore record and the card opens that look.
   */
  figure?: string;
  /** Who `figure` shows. The card previews only while that avatar is on stage. */
  owner?: AvatarId;
  figureBox?: FigureBox;
};

type Card = Omit<ExploreLook, "h">;

const photo = (id: string) => `/explore-home/${id}.webp`;
const cutout = (file: string) => `/hero-carousel/${file}.webp`;

/** A look from the live /explore feed: its record number and Pinterest image path. */
const feed = (pin: string, name: string, image: string): Card => ({
  id: `pin:${pin}`,
  name,
  src: `https://i.pinimg.com/474x/${image}`,
});

/** Two cards per column, left to right. Heights differ so the columns stagger like a masonry grid. */
const HEIGHTS: Record<Gender, readonly number[]> = {
  w: [190, 380, 356, 300, 228, 340, 366, 300],
  m: [190, 380, 356, 300, 228, 380, 366, 300],
};

/** Hand-picked real looks, one per card. An avatar's own previews take their place below. */
const FEED_LOOKS: Record<Gender, readonly Card[]> = {
  w: [
    feed("1117877938784849258", "Polo & wide-leg trousers", "d3/e5/ff/d3e5ff1e0a641394bcc08ab25670c7e7.jpg"),
    feed("1128785094137644757", "Camel wrap dress", "a4/d5/5b/a4d55be009a4cb8262951d5f97c4ae02.jpg"),
    feed("1125407394442456943", "Open shirt & linen trousers", "65/68/65/656865fe785a336685bead4b33b58a3e.jpg"),
    feed("680043612529712350", "Pink linen shirt", "42/cc/71/42cc710af09311dbd81ce1e2fcc7093a.jpg"),
    feed("4610137985311398208", "Brown cardigan & jeans", "54/50/3b/54503b19e34430dbd8c147d39a4287e7.jpg"),
    feed("643592603039766356", "Red jacket & cargos", "77/ed/b9/77edb907a6731762e7ec19e49bb12cbc.jpg"),
    feed("991495674246416999", "Green coat & trousers", "66/89/17/668917a2e66d425db9b034ef24588e65.jpg"),
    feed("1130685050257175689", "Camel sweater & jeans", "db/38/f7/db38f7402aa0c84af7bbebcca9cbf4cc.jpg"),
  ],
  m: [
    feed("62135669852782561", "Navy sweater & chinos", "b2/20/36/b22036f6ccabdff7619e82b591ea7212.jpg"),
    feed("1142225524278485503", "Black shirt & cream trousers", "48/0b/41/480b41b2140fb50e6cca22f929160bda.jpg"),
    feed("81135230779646801", "Navy overshirt & chinos", "1c/8d/63/1c8d637f6e53c6a22051bcd40fd14d65.jpg"),
    feed("16958936092614791", "Denim sherpa jacket", "e1/75/37/e1753788c72e9aa2a37f6bb4963e3b3a.jpg"),
    feed("936889528748344641", "Knit polo & trousers", "d3/19/10/d31910183cbcc6ec6d45f03d9ce5851b.jpg"),
    feed("904660643885355308", "Camel coat & turtleneck", "5f/34/09/5f3409580b8b995d13264be5eb50c4ff.jpg"),
    feed("645140715412024496", "Navy overcoat", "80/76/0d/80760d0362910ba1bc20dbb51628fbe7.jpg"),
    feed("909938299730697692", "Linen shirt & shorts", "6a/41/63/6a41631803b8581f933f8bcc44036bef.jpg"),
  ],
};

/** Cards that dress the model, by grid position, for the avatar they were cut out for. */
const OWN_LOOKS: Partial<Record<AvatarId, Partial<Record<number, Card>>>> = {
  "w-office": {
    1: { id: "satin-dress", name: "Satin dress", src: photo("satin-dress"), alt: "Burgundy satin slip dress with a cowl neckline, a small black handbag and sunglasses", figure: cutout("look_w_evening"), owner: "w-office" },
    2: { id: "striped-shirt", name: "Striped shirt & shorts", src: photo("striped-shirt"), alt: "Blue striped shirt open over a white tank, cream belted shorts, tan sandals and a straw bag", figure: cutout("look_w_coastal"), owner: "w-office" },
    4: { id: "leather-jacket", name: "Leather jacket & jeans", src: photo("leather-jacket"), alt: "Brown leather jacket over a cream top with blue jeans and a black shoulder bag", figure: cutout("look_w_leather"), owner: "w-office" },
  },
  "m-office": {
    0: { id: "bomber", name: "Bomber & trousers", src: cutout("look_m_office"), figure: cutout("look_m_office"), owner: "m-office" },
  },
  "m-errands": {
    3: { id: "puffer", name: "Puffer jacket", src: cutout("look_m_errands"), figure: cutout("look_m_errands"), owner: "m-errands" },
  },
  "m-weekend": {
    4: { id: "moto", name: "Moto jacket & jeans", src: cutout("look_m_weekend"), figure: cutout("look_m_weekend"), owner: "m-weekend" },
  },
};

/** The grid position that shows an avatar's own Travel look, when it has one. */
const TRAVEL_SLOT = 2;

export const defaultPick = (avatar: AvatarId) =>
  AVATAR_LOOKS[avatar]?.travel ? "travel" : "striped-shirt";

/** The grid for an avatar. Its Travel look uses the outfit image for the card too. */
function looksFor(gender: Gender, avatar: AvatarId): readonly ExploreLook[] {
  const travel = AVATAR_LOOKS[avatar]?.travel;
  const travelCard: Card | undefined = travel && {
    id: "travel",
    name: travel.name,
    src: travel.src,
    figure: travel.src,
    figureBox: travel.box,
    owner: avatar,
  };
  return FEED_LOOKS[gender].map((look, i) => ({
    ...((i === TRAVEL_SLOT ? travelCard : undefined) ?? OWN_LOOKS[avatar]?.[i] ?? look),
    h: HEIGHTS[gender][i],
  }));
}

const previews = (look: ExploreLook, avatar: AvatarId) => !!look.figure && look.owner === avatar;

/**
 * The centre model for this section. Every previewable outfit is stacked in
 * the same slot, and picking one wipes it in from top to bottom.
 */
export function ExploreFigure({
  gender,
  avatar,
  pick,
  className,
  act,
  lazy = false,
  ref,
}: {
  gender: Gender;
  avatar: AvatarId;
  pick: string;
  className: string;
  act?: number;
  lazy?: boolean;
  ref?: Ref<HTMLDivElement>;
}) {
  const imgs = useRef<Record<string, HTMLImageElement | null>>({});
  useFigureWipe(imgs, avatar, pick);

  return (
    <div ref={ref} className={`xp-figure ${className}`} data-act={act} aria-hidden="true">
      {looksFor(gender, avatar).map(
        (look) =>
          previews(look, avatar) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={look.figure}
              ref={(el) => {
                if (!el) return;
                imgs.current[look.id] = el;
                const unwatch = watchDecode(el);
                return () => {
                  unwatch();
                  delete imgs.current[look.id];
                };
              }}
              className={look.id === pick ? "on" : undefined}
              style={boxStyle(look.figureBox)}
              src={look.figure}
              alt=""
              loading={lazy ? "lazy" : undefined}
              fetchPriority="low"
              decoding="async"
            />
          ),
      )}
    </div>
  );
}

type PickProps = {
  gender: Gender;
  avatar: AvatarId;
  pick: string;
  onPick: (id: string) => void;
};

const lookHref = (look: ExploreLook) =>
  EXPLORE_FEED_ENABLED ? `/explore?look=${encodeURIComponent(look.id)}` : BROWSE_HREF;

export function ExploreCard({
  look,
  avatar,
  pick,
  onPick,
}: PickProps & { look: ExploreLook }) {
  const on = look.id === pick;
  const className = `xp-card${on ? " on" : ""}`;
  const inner = (
    <>
      <span
        className={`xp-ph${look.src === look.figure ? " cut" : ""}${look.figureBox ? " whole" : ""}`}
        style={{ ["--h" as string]: `${look.h}px` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={look.src} src={look.src} alt={look.alt ?? ""} loading="lazy" decoding="async" />
        {on && (
          <svg className="xp-tick" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 12.5l4 4 8-9" />
          </svg>
        )}
      </span>
      <span className="xp-name">{look.name}</span>
    </>
  );
  return previews(look, avatar) ? (
    <button type="button" className={className} aria-pressed={on} onClick={() => onPick(look.id)}>
      {inner}
    </button>
  ) : (
    <Link className={className} href={lookHref(look)} prefetch={false}>
      {inner}
    </Link>
  );
}

function ExploreCta() {
  return (
    <Link
      className="xp-cta"
      href={BROWSE_HREF}
      data-track="home_explore_cta_clicked"
      aria-label={EXPLORE_COPY.cta}
    >
      {/* Same staggered letter roll as the hero's Download App button. */}
      <span aria-hidden="true">
        {[...EXPLORE_COPY.cta].map((char, i) => (
          <span className="xp-ch" key={i}>
            <i style={{ transitionDelay: `${i * 18}ms` }}>{char === " " ? "\u00A0" : char}</i>
          </span>
        ))}
      </span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

/** First scroll: the top card of every column. Second scroll: the bottom ones. */
const CARD_STEP = [0, 1, 0, 1, 0, 1, 0, 1] as const;
export const EXPLORE_STEPS = 2;
/** Share of each step's scroll in which its cards move in; the rest is the hold. */
export const EXPLORE_STEP_IN = 0.94;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export type ExploreOverlayHandle = {
  /** `progress` counts card steps: 0 is none shown, EXPLORE_STEPS is all shown. */
  render: (progress: number, overlayOpacity: number, interactive: boolean) => void;
};

/** Desktop overlay inside Hero's sticky 1440×900 frame. Hero owns the centred figure. */
export const ExploreOverlay = forwardRef<ExploreOverlayHandle, PickProps>(
  function ExploreOverlay({ gender, avatar, pick, onPick }, ref) {
    const rootRef = useRef<HTMLElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
    const looks = looksFor(gender, avatar);

    useImperativeHandle(
      ref,
      () => ({
        render(progress, overlayOpacity, interactive) {
          const root = rootRef.current;
          if (!root) return;
          const op = clamp(overlayOpacity);
          root.style.opacity = String(op);
          // A class, not inline pointer-events: cards and links switch together.
          root.classList.toggle("live", interactive && op > 0.5);
          if (op <= 0.001) return;
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          itemRefs.current.forEach((item, i) => {
            if (!item) return;
            // Smoothstep: soft start, even glide, soft stop.
            const raw = clamp((progress - CARD_STEP[i]) / EXPLORE_STEP_IN);
            const t = reduce ? 1 : raw * raw * (3 - 2 * raw);
            // Solid all the way: cards slide up from below the frame, never see-through.
            item.style.visibility = t > 0 ? "visible" : "hidden";
            item.style.transform = t < 1 ? `translateY(${(1 - t) * 700}px)` : "";
            item.classList.toggle("off", t < 0.95);
          });
        },
      }),
    );

    return (
      <section
        ref={rootRef}
        className="xp-overlay"
        data-screen-label="Explore"
        aria-labelledby="xp-h-desktop"
      >
        <header className="xp-head">
          <p className="xp-eyebrow">{EXPLORE_COPY.eyebrow}</p>
          <h2 className="xp-h" id="xp-h-desktop">{EXPLORE_COPY.title}</h2>
          <p className="xp-desc">{EXPLORE_COPY.desc}</p>
        </header>
        <div className="xp-cols">
          {[0, 1, 2, 3].map((c) => (
            <div key={c} className="xp-col">
              {looks.slice(c * 2, c * 2 + 2).map((look, r) => (
                <div
                  key={r}
                  ref={(el) => {
                    itemRefs.current[c * 2 + r] = el;
                  }}
                  className="xp-item"
                >
                  <ExploreCard look={look} gender={gender} avatar={avatar} pick={pick} onPick={onPick} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <ExploreCta />
      </section>
    );
  },
);

/** Swipeable row of every look, for phones and tablets. */
export function ExploreStrip({
  itemProps,
  ...props
}: PickProps & {
  /** Extra attributes per card, e.g. the scroll reveal window on phones. */
  itemProps?: (i: number) => Record<string, string>;
}) {
  return (
    <div className="xp-strip" role="group" aria-label="Outfits">
      {looksFor(props.gender, props.avatar).map((look, i) => (
        <div key={look.id} className="xp-item" {...itemProps?.(i)}>
          <ExploreCard look={look} {...props} />
        </div>
      ))}
    </div>
  );
}

/** Plain stacked version: reduced motion and short screens on phones and tablets. */
export default function ExploreStage(props: PickProps) {
  return (
    <section className="xp" aria-labelledby="xp-h">
      <header>
        <p className="xp-eyebrow">{EXPLORE_COPY.eyebrow}</p>
        <h2 className="xp-h" id="xp-h">{EXPLORE_COPY.title}</h2>
        <p className="xp-desc">{EXPLORE_COPY.desc}</p>
      </header>
      <ExploreFigure gender={props.gender} avatar={props.avatar} pick={props.pick} className="xp-inline" lazy />
      <ExploreStrip {...props} />
      <ExploreCta />
    </section>
  );
}
