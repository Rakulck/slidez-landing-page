"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { AVATARS, type Audience } from "@/lib/explore-looks";
// the Woman / Man toggle and upload button are the AI Stylist hero's own (.sx-*)
import "@/components/features/ai-stylist/hero-stage.css";

export const PHOTO_KEY = "slidez.photo";
const MAX_HEIGHT = 700;

const POSITIONS: Record<string, string> = { "0": "d0", "1": "dp1", "-1": "dm1", "2": "dp2", "-2": "dm2" };

/** Shrinks an upload on this device before it is kept for the tab. */
function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, MAX_HEIGHT / img.height);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * k;
      canvas.height = img.height * k;
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable image"));
    };
    img.src = url;
  });
}

export type AvatarItem = { key: string; src: string; label: string; isPhoto: boolean };

/**
 * Who to style a look on: the AI Stylist's avatars for the chosen gender, plus the visitor's own
 * photo once they add one. Shared by the look screen's "Try it on" and the Explore outfit sheet.
 */
export function useAvatarPicker(initialGender: Audience) {
  const [gender, setGender] = useState<Audience>(initialGender);
  const [knob, setKnob] = useState<"" | "toR" | "toL">("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [announce, setAnnounce] = useState("");
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(PHOTO_KEY);
      if (stored?.startsWith("data:image/")) setPhoto(stored);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const avatars: AvatarItem[] = AVATARS.filter((a) => a.audience === gender).map((a, i) => ({
    key: a.id,
    src: a.src,
    label: `AI avatar ${i + 1}`,
    isPhoto: false,
  }));
  // your own photo, once uploaded, comes first
  const items: AvatarItem[] = photo ? [{ key: "upload", src: photo, label: "Your photo", isPhoto: true }, ...avatars] : avatars;
  const n = items.length;
  const selected = items[active] ?? items[0];

  const choose = (i: number) => {
    setActive(i);
    radios.current[i]?.focus({ preventScroll: true });
    setAnnounce(items[i].label);
  };
  const step = (k: number) => {
    if (n > 1) choose((active + k + n) % n);
  };

  const forgetPhoto = () => {
    setPhoto(null);
    try {
      sessionStorage.removeItem(PHOTO_KEY);
    } catch {
      /* storage unavailable */
    }
  };

  // as on the AI Stylist, switching Woman / Man shows that set of avatars
  const pickGender = (g: Audience) => {
    if (g === gender) return;
    setKnob(g === "men" ? "toR" : "toL");
    setGender(g);
    forgetPhoto();
    setActive(0);
    setError("");
    setAnnounce(g === "men" ? "Man" : "Woman");
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const data = await shrinkImage(file);
      setPhoto(data);
      setActive(0);
      setError("");
      setAnnounce("Photo added");
      try {
        sessionStorage.setItem(PHOTO_KEY, data);
      } catch {
        /* too large to keep; it still works until the page is left */
      }
    } catch {
      setError("We couldn't read that image. Try a JPG or PNG.");
    } finally {
      input.value = "";
    }
  };

  return { gender, knob, setKnob, photo, items, active, selected, error, setError, announce, radios, fileRef, step, choose, pickGender, onFile };
}

export type AvatarPickerState = ReturnType<typeof useAvatarPicker>;

/** The V of avatars (arrow keys or swipe to change), the Woman / Man toggle and the upload button. */
export default function AvatarPicker({ picker }: { picker: AvatarPickerState }) {
  const { gender, knob, setKnob, photo, items, active, announce, radios, fileRef, step, choose, pickGender, onFile } = picker;
  const n = items.length;
  const swipeX = useRef<number | null>(null);

  const onKeyDown = (e: KeyboardEvent) => {
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    step(k);
  };

  return (
    <>
      <div
        className="lk-who"
        role="radiogroup"
        aria-label="Who to style it on. Use the arrow keys to change"
        onPointerDown={(e) => {
          swipeX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeX.current === null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) >= 40) step(dx < 0 ? 1 : -1);
        }}
      >
        {items.map((item, i) => {
          let d = (i - active + n) % n;
          if (d > n / 2) d -= n;
          return (
            <button
              key={item.key}
              ref={(el) => {
                radios.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={d === 0}
              aria-label={item.label}
              tabIndex={d === 0 ? 0 : -1}
              className={`lk-m ${item.isPhoto ? "photo " : ""}${POSITIONS[String(d)] ?? "far"}`}
              onClick={() => choose(i)}
              onKeyDown={onKeyDown}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" draggable={false} />
            </button>
          );
        })}
      </div>

      <div className="sx-upw">
        <div
          className={`sx-tg sx-glass ${knob}`}
          data-g={gender === "men" ? "Men" : "Women"}
          role="group"
          aria-label="Models"
          onAnimationEnd={() => setKnob("")}
        >
          <span className="sx-knob" aria-hidden="true" />
          {(["women", "men"] as const).map((g) => (
            <button key={g} type="button" aria-pressed={gender === g} onClick={() => pickGender(g)}>
              {g === "women" ? "Woman" : "Man"}
            </button>
          ))}
        </div>

        <button type="button" className="sx-up sx-glass" onClick={() => fileRef.current?.click()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 15V3M7 8l5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
          </svg>
          <span>{photo ? "Change photo" : "Upload your photo"}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      </div>
      <p className="ex-sr" aria-live="polite">
        {announce}
      </p>
    </>
  );
}
