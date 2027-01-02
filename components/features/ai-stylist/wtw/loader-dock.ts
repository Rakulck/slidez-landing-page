import { createContext } from "react";

/*
 * A minimised AI Stylist keeps the loader running: the bird carries on with whatever it is doing,
 * minus the backdrop, above the loader's button, which is the progress bar. This is done from
 * outside so that public/stylist-loader/index.html can be replaced without redoing it.
 */

export type LoaderDock = {
  /** Show only the bird and the progress bar. */
  docked: boolean;
  /** Told about the running loader, and null once it is gone. `press` is its button. */
  register: (loader: { press: () => void } | null) => void;
};

/** Provided by whatever can minimise the loader; without it the loader is always shown whole. */
export const LoaderDockContext = createContext<LoaderDock | null>(null);

/* backdrops only, by their names in the drawing; whatever the bird uses or plays with stays */
const BACKDROP = [
  "town", "road", "kerb", "peaks", "isle", "bird", "sun", "rays", "sea0", "sea1", "sand", "moon", "win", "tree",
  "hills", "snow", "c0", "c1", "c2", "k0", "k1",
  ...[0, 1, 2, 3, 4].flatMap((i) => [`tr${i}`, `spot${i}`, `tile${i}`]),
  "tile5",
]
  .map((name) => `[data-p="${name}"]`)
  .join(",");

/*
 * The drawing is 220px square with its floor an eighth of the way up, which is put 8px above the bar
 * so that wheels and table tops show. It is clipped just inside the bar so nothing shows below it.
 */
const CSS = `
html.sz-dock, .sz-dock body, .sz-dock .sl { background: transparent !important; }
.sz-dock :is(.sl-top, .sl-hint, .sl-note, .sl-pieces, .sl-p-tap, .sl-p-veil, .sl-p-sheet) { visibility: hidden !important; }
.sz-dock .sl-av :is(${BACKDROP}) { display: none; }
.sz-dock .sl-av { top: auto !important; bottom: 47px !important; width: 220px !important; height: 220px !important; margin-left: -110px !important; border-radius: 0; clip-path: inset(-100px -100px 16px -100px); }
.sz-dock .sl-foot { left: 8px !important; right: 8px !important; bottom: 8px !important; top: auto !important; width: auto !important; margin: 0 !important; filter: drop-shadow(0 6px 14px rgba(10, 10, 10, 0.18)); }
`;

export function createLoaderDock(win: Window) {
  const doc = win.document;
  const style = doc.createElement("style");
  style.textContent = CSS;
  doc.head.appendChild(style);

  return {
    set(docked: boolean) {
      doc.documentElement.classList.toggle("sz-dock", docked);
      // the card around the frame has its own buttons
      doc.querySelectorAll<HTMLElement>(".sl-av, .sl-cta").forEach((el) => (el.tabIndex = docked ? -1 : 0));
    },
    press() {
      doc.querySelector<HTMLElement>(".sl-cta")?.click();
    },
  };
}
