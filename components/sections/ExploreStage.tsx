"use client";

import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
} from "react";
import Link from "next/link";
import { BROWSE_HREF, EXPLORE_FEED_ENABLED } from "@/lib/features";
import { AVATAR_LOOKS, type AvatarId, type FigureBox } from "@/lib/avatar-looks";
import { boxStyle, useFigureWipe, watchDecode } from "./outfit-image";
import "./explore-stage.css";

type Gender = "w" | "m";

const TABS = ["For you", "Work", "Date night", "Casual", "Travel"] as const;
type Tab = (typeof TABS)[number];

/** Matching tab on /explore (see OCCASION_FACETS). */
const TAB_PARAM: Record<Tab, string | null> = {
  "For you": null,
  Work: "Work",
  "Date night": "Date Night",
  Casual: "Casual",
  Travel: "Travel",
};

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
  /** Card height in the desktop columns. */
  h: number;
  tabs: readonly Tab[];
  /**
   * Cutout for the centre stage. With one, the card previews the outfit on the
   * model; without one, the card opens a search for it on /explore.
   */
  figure?: string;
  /** Who `figure` shows. The card previews only while that avatar is on stage. */
  owner?: AvatarId;
  figureBox?: FigureBox;
};

const photo = (id: string) => `/explore-home/${id}.webp`;
const cutout = (file: string) => `/hero-carousel/${file}.webp`;

/** Two looks per column, left to right. Heights differ so the columns stagger like a masonry grid. */
export const EXPLORE_LOOKS: Record<Gender, readonly ExploreLook[]> = {
  w: [
    { id: "linen-blazer", name: "Linen blazer", src: photo("linen-blazer"), h: 190, tabs: ["Work"] },
    { id: "satin-dress", name: "Satin dress", src: photo("satin-dress"), h: 380, tabs: ["Date night"], figure: cutout("look_w_evening"), owner: "w-office" },
    { id: "striped-shirt", name: "Striped shirt & shorts", src: photo("striped-shirt"), h: 356, tabs: ["Casual", "Travel"], figure: cutout("look_w_coastal"), owner: "w-office" },
    { id: "yellow-dress", name: "Yellow slip dress", src: photo("yellow-dress"), h: 300, tabs: ["Date night", "Travel"] },
    { id: "leather-jacket", name: "Leather jacket & jeans", src: photo("leather-jacket"), h: 228, tabs: ["Casual", "Date night"], figure: cutout("look_w_leather"), owner: "w-office" },
    { id: "olive-jacket", name: "Olive overshirt", src: photo("olive-jacket"), h: 340, tabs: ["Casual"] },
    { id: "polo-trousers", name: "Polo & wide-leg trousers", src: photo("polo-trousers"), h: 366, tabs: ["Work"] },
    { id: "striped-knit", name: "Striped knit", src: photo("striped-knit"), h: 300, tabs: ["Casual"] },
  ],
  m: [
    { id: "bomber", name: "Bomber & trousers", src: cutout("look_m_office"), h: 190, tabs: ["Work"], figure: cutout("look_m_office"), owner: "m-office" },
    { id: "leather-turtleneck", name: "Leather jacket & turtleneck", src: cutout("paywall_men3_model"), h: 380, tabs: ["Date night"], figure: cutout("paywall_men3_model") },
    { id: "camp-shirt", name: "Camp shirt & shorts", src: cutout("look_m_vacation"), h: 356, tabs: ["Casual", "Travel"], figure: cutout("look_m_vacation") },
    { id: "puffer", name: "Puffer jacket", src: cutout("look_m_errands"), h: 300, tabs: ["Casual"], figure: cutout("look_m_errands"), owner: "m-errands" },
    { id: "moto", name: "Moto jacket & jeans", src: cutout("look_m_weekend"), h: 228, tabs: ["Casual", "Date night"], figure: cutout("look_m_weekend"), owner: "m-weekend" },
    { id: "striped-shirt", name: "Striped shirt & white trousers", src: cutout("look_m_brunch"), h: 380, tabs: ["Work", "Travel"], figure: cutout("look_m_brunch") },
    { id: "quarter-zip", name: "Quarter-zip & trousers", src: cutout("paywall_men4_model"), h: 366, tabs: ["Work", "Travel"], figure: cutout("paywall_men4_model") },
    { id: "palm-shirt", name: "Palm print shirt", src: "/explore/insp-7.webp", h: 300, tabs: ["Casual", "Travel"] },
  ],
};

/** The card each gender's grid hands over to an avatar's own Travel look. */
const TRAVEL_SLOT: Record<Gender, string> = {
  w: "striped-shirt",
  m: "camp-shirt",
};

export const defaultPick = (gender: Gender, avatar: AvatarId) =>
  AVATAR_LOOKS[avatar]?.travel ? "travel" : TRAVEL_SLOT[gender];

/** The grid for an avatar. Its Travel look uses the outfit image for the card too. */
function looksFor(gender: Gender, avatar: AvatarId): readonly ExploreLook[] {
  const travel = AVATAR_LOOKS[avatar]?.travel;
  if (!travel) return EXPLORE_LOOKS[gender];
  return EXPLORE_LOOKS[gender].map((look) =>
    look.id === TRAVEL_SLOT[gender]
      ? {
          id: "travel",
          name: travel.name,
          src: travel.src,
          h: look.h,
          tabs: ["Travel"],
          figure: travel.src,
          figureBox: travel.box,
          owner: avatar,
        }
      : look,
  );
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

const searchHref = (look: ExploreLook, gender: Gender) =>
  EXPLORE_FEED_ENABLED
    ? `/explore?q=${encodeURIComponent(look.name.toLowerCase()).replace(/%20/g, "+")}&a=${gender === "w" ? "women" : "men"}`
    : BROWSE_HREF;

export function ExploreCard({
  look,
  gender,
  avatar,
  pick,
  onPick,
  dim = false,
}: PickProps & { look: ExploreLook; dim?: boolean }) {
  const on = look.id === pick;
  const className = `xp-card${on ? " on" : ""}${dim && !on ? " dim" : ""}`;
  const inner = (
    <>
      <span
        className={`xp-ph${look.src === look.figure ? " cut" : ""}${look.figureBox ? " whole" : ""}`}
        style={{ ["--h" as string]: `${look.h}px` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={look.src} src={look.src} alt="" loading="lazy" decoding="async" />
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
    <Link className={className} href={searchHref(look, gender)} prefetch={false}>
      {inner}
    </Link>
  );
}

function ExploreTabs({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  return (
    <div className="xp-tabs" role="group" aria-label="Filter outfits by occasion">
      {TABS.map((t) => (
        <button key={t} type="button" aria-pressed={t === tab} onClick={() => onTab(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}

function ExploreCta({ tab }: { tab: Tab }) {
  const occasion = EXPLORE_FEED_ENABLED ? TAB_PARAM[tab] : null;
  return (
    <Link
      className="xp-cta"
      href={occasion ? `${BROWSE_HREF}?o=${occasion.replace(" ", "+")}` : BROWSE_HREF}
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

const isDim = (look: ExploreLook, tab: Tab) =>
  tab !== "For you" && !look.tabs.includes(tab);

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
    const [tab, setTab] = useState<Tab>("For you");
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
          <ExploreTabs tab={tab} onTab={setTab} />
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
                  <ExploreCard look={look} gender={gender} avatar={avatar} pick={pick} onPick={onPick} dim={isDim(look, tab)} />
                </div>
              ))}
            </div>
          ))}
        </div>
        <ExploreCta tab={tab} />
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
      <ExploreCta tab="For you" />
    </section>
  );
}
