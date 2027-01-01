"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { AVATAR_LOOKS, type AvatarId } from "@/lib/avatar-looks";
import { boxStyle, useFigureWipe, watchDecode } from "./outfit-image";

/** The AI Stylist's occasions, in the order of each avatar's examples. */
export const OCCASION_LABELS = ["Weekend layers", "Date night", "Office casual"] as const;
export const DATE_NIGHT = 1;

/** The avatar and the visitor's occasion, shared by every layout of the section. */
export type StylistSelection = {
  avatar: AvatarId;
  /** The occasion asked for; its button is marked at once. */
  occasion: number;
  /** The occasion on screen: it follows `occasion` once that image can be painted. */
  shown: number;
  onChoose: (occasion: number) => void;
};

/**
 * Holds the previous example until the asked-for image is decoded. A load that
 * finishes after another choice is dropped.
 */
export function useDecodedOccasion(avatar: AvatarId, occasion: number) {
  const [shown, setShown] = useState(occasion);
  const src = AVATAR_LOOKS[avatar].stylist[occasion].src;

  useEffect(() => {
    let live = true;
    const img = new Image();
    img.src = src;
    img.decode().then(
      () => {
        if (live) setShown(occasion);
      },
      () => {},
    );
    return () => {
      live = false;
    };
  }, [src, occasion]);

  return shown;
}

/** The avatar's three examples stacked in one slot, with the one on screen marked `on`. */
export function StylistFigure({
  avatar,
  shown,
  className,
  act,
  lazy = false,
  labelled = false,
  ref,
}: {
  avatar: AvatarId;
  shown: number;
  className: string;
  act?: number;
  lazy?: boolean;
  /** Give the image on screen its description, where the figure is not decoration. */
  labelled?: boolean;
  ref?: Ref<HTMLDivElement>;
}) {
  const examples = AVATAR_LOOKS[avatar].stylist;
  const imgs = useRef<Record<string, HTMLImageElement | null>>({});
  useFigureWipe(imgs, avatar, examples[shown].src);

  return (
    <div ref={ref} className={`fig-stack ${className}`} data-act={act} aria-hidden={!labelled}>
      {examples.map((example, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={example.src}
          ref={(el) => {
            if (!el) return;
            imgs.current[example.src] = el;
            const unwatch = watchDecode(el);
            return () => {
              unwatch();
              delete imgs.current[example.src];
            };
          }}
          className={i === shown ? "on" : undefined}
          style={boxStyle(example.box)}
          src={example.src}
          alt={labelled && i === shown ? example.alt : ""}
          aria-hidden={i !== shown}
          loading={lazy ? "lazy" : undefined}
          fetchPriority="low"
          decoding="async"
        />
      ))}
    </div>
  );
}
