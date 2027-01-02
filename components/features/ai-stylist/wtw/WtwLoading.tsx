"use client";

import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createLoaderDock, LoaderDockContext } from "./loader-dock";
import type { WtwProductItem } from "./wtw-utils";

/*
 * The styling animation is a self-contained page (public/stylist-loader/index.html) with its own
 * avatar, outfits, font and script. It runs in a same-origin iframe so its global styles stay out
 * of the site, and is driven through its `SlidezLoader` API. Replace that file to update it.
 */

type SlidezLoader = {
  onSeeLook: (() => void) | null;
  onViewProduct: ((piece: { productLink?: string | null }) => void) | null;
  play: (seconds: number, waitForResult: boolean) => void;
  done: () => void;
  closeSheet: () => boolean;
  setPieces: (pieces: object[]) => void;
};

/* how long the steps take before it holds on "Final touches" for the result */
const RUN_SECONDS = 23;

/* first match wins, so the specific occasions come before the seasons and "casual" */
const OCCASIONS: [RegExp, string][] = [
  [/\b(office|work|interview|meeting|business)\b/, "office"],
  [/\b(date|romantic|anniversary)\b/, "date"],
  [/\b(brunch|coffee)\b/, "brunch"],
  [/\b(party|club|night out|concert|wedding|new year)/, "party"],
  [/\b(gym|sport|sporty|workout|running)\b/, "sporty"],
  [/\b(hike|hiking|trail|camping)\b/, "hike"],
  [/\b(beach|pool)\b/, "beach"],
  [/\b(vacation|holiday|travel|trip|airport)\b/, "vacation"],
  [/\b(summer)\b/, "summer"],
  [/\b(fall|autumn)\b/, "fall"],
  [/\b(winter|cold|snow)\b/, "winter"],
  [/\b(casual|everyday|relaxed|weekend)\b/, "casual"],
];

type WtwLoadingProps = {
  query: string;
  /** True once the result is here. */
  apiDone: boolean;
  productItems?: WtwProductItem[];
  /** "See my look" was pressed. */
  onSeeLook: () => void;
};

export default function WtwLoading({ query, apiDone, productItems, onSeeLook }: WtwLoadingProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [api, setApi] = useState<SlidezLoader | null>(null);
  const dockRef = useRef<ReturnType<typeof createLoaderDock> | null>(null);
  const dock = useContext(LoaderDockContext);
  const docked = !!dock?.docked;
  const register = dock?.register;
  // fixed for the run: a changing src would reload the animation
  const [src] = useState(() => {
    const occasion = OCCASIONS.find(([re]) => re.test(query.toLowerCase()))?.[1];
    return `/stylist-loader/index.html?preview=0${occasion ? `&occasion=${occasion}` : ""}`;
  });

  const connect = () => {
    const win = frameRef.current?.contentWindow as (Window & { SlidezLoader?: SlidezLoader }) | null | undefined;
    const loader = win?.SlidezLoader;
    if (!win || !loader) return;
    // there is nowhere to go back to from here; the page around it has its own navigation
    const style = win.document.createElement("style");
    style.textContent = ".sl-back{display:none}";
    win.document.head.appendChild(style);
    loader.onViewProduct = (piece) => {
      if (piece.productLink) window.open(piece.productLink, "_blank", "noopener,noreferrer");
    };
    // key presses stay inside the frame: pass Escape on, unless it closes a product's details
    win.document.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "Escape" || loader.closeSheet()) return;
        frameRef.current?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      },
      true,
    );
    loader.play(RUN_SECONDS, true);
    dockRef.current = createLoaderDock(win);
    setApi(loader);
  };

  useEffect(() => {
    if (!api || !register) return;
    register({ press: () => dockRef.current?.press() });
    return () => register(null);
  }, [api, register]);

  useLayoutEffect(() => {
    if (api) dockRef.current?.set(docked);
  }, [api, docked]);

  useEffect(() => {
    if (api) api.onSeeLook = onSeeLook;
  }, [api, onSeeLook]);

  useEffect(() => {
    if (!api || !productItems?.length) return;
    api.setPieces(
      productItems.map(({ imageUrl, name, brand, productLink }) => ({ image: imageUrl, name, brand, productLink })),
    );
  }, [api, productItems]);

  useEffect(() => {
    if (api && apiDone) api.done();
  }, [api, apiDone]);

  return (
    <iframe
      ref={frameRef}
      src={src}
      onLoad={connect}
      title="Creating your look"
      className="wtw-loader block h-[calc(100dvh-160px)] max-h-[760px] min-h-[560px] w-full border-0 bg-white"
    />
  );
}
