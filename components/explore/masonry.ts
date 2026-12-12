import type { Look } from "@/lib/explore-looks";

export type Pos = { x: number; y: number; w: number };

/** Masonry: shortest column first, from each image's known size. */
export function layoutMasonry(looks: Look[], width: number, columns: number, narrow: boolean) {
  const gap = narrow ? 10 : 16;
  const capH = narrow ? 28 : 30;
  const cw = (width - gap * (columns - 1)) / columns;
  const heights = new Array<number>(columns).fill(0);
  const pos = new Map<string, Pos>();
  for (const look of looks) {
    const c = heights.indexOf(Math.min(...heights));
    pos.set(look.id, { x: c * (cw + gap), y: heights[c], w: cw });
    heights[c] += (cw * look.h) / look.w + capH + gap * 1.5;
  }
  return { pos, height: Math.max(0, Math.max(...heights) - gap) };
}
