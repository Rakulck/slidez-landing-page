import { useLayoutEffect, useRef, type CSSProperties, type RefObject } from "react";
import type { FigureBox } from "@/lib/avatar-looks";

/*
 * The desktop model slot in the 1440×900 frame is 420×611 at (510, 190): the original
 * 650px slot at 174px, trimmed 2.5% off the top and 3.5% off the bottom so the head
 * clears the section copy and the feet clear the gender toggle. Dots and leader lines
 * are measured on the original slot; these carry them onto the trimmed figure.
 */
const SLOT_SCALE = 0.94;
export const slotX = (x: number) => 720 + (x - 720) * SLOT_SCALE;
export const slotY = (y: number) => 190 + (y - 174) * SLOT_SCALE;

/** Fired on an outfit image once it can be painted; bubbles. */
export const OUTFIT_READY = "outfit-ready";

/**
 * Ref callback: marks an outfit image once it is decoded, so a scroll wipe never
 * reveals a half-loaded figure. Outfit images are keyed by source, so a load that
 * finishes after an avatar switch lands on a removed element and is dropped.
 */
export function watchDecode(img: HTMLImageElement) {
  let live = true;
  const done = () => {
    const mark = () => {
      if (!live || !img.naturalWidth) return;
      img.dataset.ready = "1";
      img.dispatchEvent(new CustomEvent(OUTFIT_READY, { bubbles: true }));
    };
    img.decode().then(mark, mark);
  };
  if (img.complete && img.naturalWidth) done();
  else img.addEventListener("load", done);
  return () => {
    live = false;
    img.removeEventListener("load", done);
  };
}

/** Whether a figure (an image, or Explore's stack of them) has something to show. */
export function outfitReady(el: HTMLElement) {
  const img = el instanceof HTMLImageElement ? el : el.querySelector<HTMLImageElement>("img.on");
  return img?.dataset.ready === "1";
}

export const boxStyle = (box?: FigureBox): CSSProperties | undefined =>
  box && { top: `${box.top * 100}%`, height: `${box.height * 100}%`, bottom: "auto" };

/**
 * `clip-path` that shows the slot from `from` to `to` (fractions of the slot's
 * height) on an element whose own box may start and end elsewhere, so that two
 * differently sized figures are cut on the same line.
 */
export function slotClip(el: HTMLElement, from: number, to: number) {
  const top = Number(el.dataset.boxTop ?? 0);
  const height = Number(el.dataset.boxHeight ?? 1);
  if (from <= 0 && to >= 1) return "";
  const a = from <= 0 ? 0 : (from - top) / height;
  const b = to >= 1 ? 0 : (top + height - to) / height;
  return `inset(${(a * 100).toFixed(2)}% 0 ${(b * 100).toFixed(2)}% 0)`;
}

const WIPE: KeyframeAnimationOptions = {
  duration: 700,
  easing: "cubic-bezier(.77,0,.175,1)",
};

/**
 * In a stack of outfit images, wipes a newly picked one in from the top. A change
 * of `group` (the avatar) just swaps.
 */
export function useFigureWipe(
  imgs: RefObject<Record<string, HTMLImageElement | null>>,
  group: string,
  pick: string,
) {
  const prev = useRef({ group, pick });

  useLayoutEffect(() => {
    const from = prev.current;
    prev.current = { group, pick };
    if (from.group !== group || from.pick === pick) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anims = [
      imgs.current[from.pick]?.animate(
        [
          { opacity: 1, clipPath: "inset(0 0 0 0)" },
          { opacity: 1, clipPath: "inset(100% 0 0 0)" },
        ],
        WIPE,
      ),
      imgs.current[pick]?.animate(
        [{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
        WIPE,
      ),
    ];
    return () => anims.forEach((a) => a?.cancel());
  }, [imgs, group, pick]);
}
