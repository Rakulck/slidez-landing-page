"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import type { Gender } from "@/lib/slidezCallableFunctions";
import type { StageModel } from "@/lib/stylist-hero-models";
import "./hero-stage.css";

const POSITIONS: Record<string, string> = {
  "0": "d0",
  "1": "dp1",
  "-1": "dm1",
  "2": "dp2",
  "-2": "dm2",
};

export type HeroStageProps = {
  gender: Gender;
  onGender: (g: Gender) => void;
  /** Models in display order; the "upload your photo" card is always last. */
  models: StageModel[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onUploadClick: () => void;
  onClearUploadedPhoto: () => void;

  input: string;
  onInput: (value: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  submitLabel: string;
  loading: boolean;
  onSubmit: () => void;

  chips: string[];
  activeChip: string | null;
  onChip: (chip: string) => void;

  error?: string | null;
  announce?: string;
};

/** The V-shape model stage, glass Woman / Man toggle, prompt pill and occasion links. */
export default function HeroStage({
  gender,
  onGender,
  models,
  activeIndex,
  onSelect,
  onUploadClick,
  onClearUploadedPhoto,
  input,
  onInput,
  inputRef,
  placeholder,
  submitLabel,
  loading,
  onSubmit,
  chips,
  activeChip,
  onChip,
  error,
  announce,
}: HeroStageProps) {
  const [knob, setKnob] = useState<"" | "toR" | "toL">("");
  const swipeX = useRef<number | null>(null);
  const n = models.length;

  const step = (k: number) => onSelect((activeIndex + k + n) % n);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const pickGender = (g: Gender) => {
    if (g === gender) return;
    setKnob(g === "Men" ? "toR" : "toL");
    onGender(g);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="sx-stage">
      <div
        className="sx-v"
        role="group"
        aria-label="Models. Use the arrow keys to change"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          swipeX.current = e.clientX;
        }}
        onPointerUp={(e) => {
          if (swipeX.current == null) return;
          const dx = e.clientX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        }}
      >
        {models.map((m, i) => {
          let d = (i - activeIndex + n) % n;
          if (d > n / 2) d -= n;
          const pos = POSITIONS[String(d)] ?? "far";
          const isUpload = m.id === "upload";
          const clearPhoto = (e: MouseEvent) => {
            e.stopPropagation();
            onClearUploadedPhoto();
          };
          return (
            <button
              key={m.id}
              type="button"
              className={`sx-m ${isUpload ? "sx-m--photo" : ""} ${isUpload && !m.src ? "sx-m--empty" : ""} ${pos}`}
              aria-label={m.alt}
              aria-pressed={d === 0}
              tabIndex={d === 0 || Math.abs(d) > 2 ? -1 : 0}
              onClick={() => {
                if (d !== 0) {
                  onSelect(i);
                  return;
                }
                if (isUpload && !m.src) onUploadClick();
              }}
            >
              {m.src ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.src} alt="" draggable={false} decoding="async" />
                  {isUpload && d === 0 && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="Remove your photo"
                      className="sx-m-clear"
                      onClick={clearPhoto}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") clearPhoto(e as unknown as MouseEvent);
                      }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </span>
                  )}
                </>
              ) : (
                <span className="sx-m-upload">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 15V3M7 8l5-5 5 5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
                  </svg>
                  <span>Upload your photo</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="sx-dots" aria-hidden="true">
        {models.map((m, i) => (
          <i key={m.id} className={i === activeIndex ? "on" : undefined} />
        ))}
      </div>

      <div className="sx-upw">
        <div
          className={`sx-tg sx-glass ${knob}`}
          data-g={gender}
          role="group"
          aria-label="Models"
          onAnimationEnd={() => setKnob("")}
        >
          <span className="sx-knob" aria-hidden="true" />
          {(["Women", "Men"] as const).map((g) => (
            <button key={g} type="button" aria-pressed={gender === g} onClick={() => pickGender(g)}>
              {g === "Women" ? "Woman" : "Man"}
            </button>
          ))}
        </div>
      </div>

      <form className="sx-pr" role="search" onSubmit={submit}>
        <svg className="sx-spark" viewBox="0 0 24 24" fill="#0a0a0a" aria-hidden="true">
          <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" />
        </svg>
        <label className="sx-sr" htmlFor="sx-prompt">
          Describe your plans
        </label>
        <input
          id="sx-prompt"
          ref={inputRef}
          type="text"
          autoComplete="off"
          value={input}
          onChange={(e) => onInput(e.target.value)}
          placeholder={placeholder}
          suppressHydrationWarning
        />
        <button className="sx-go" type="submit" disabled={loading} aria-label={submitLabel}>
          {loading ? (
            <span className="sx-spin" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          )}
        </button>
      </form>

      {chips.length > 0 && (
        <div className="sx-row">
          <div className="sx-occ" role="group" aria-label="Occasions">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="sx-lk"
                aria-pressed={activeChip === chip}
                onClick={() => onChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>
      )}

      {error ? (
        <p className="sx-err" role="alert">
          {error}
        </p>
      ) : null}
      <p className="sx-sr" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
