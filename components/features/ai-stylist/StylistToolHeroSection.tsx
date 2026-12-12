"use client";

import { useState, useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import StylistTool from "@/components/features/ai-stylist/StylistTool";
import type { WtwFlowScreen } from "@/components/features/ai-stylist/wtw";
import "./hero-stage.css";

export type StylistToolHeroSectionProps = {
  ariaLabel: string;
  title: ReactNode;
  subtitle: ReactNode;
  submitLabel?: string;
  chips?: string[];
  prompts?: string[];
  externalPrompt?: string;
  externalPromptKey?: number;
  externalGender?: "Women" | "Men";
  externalPhoto?: string;
  titleRef?: RefObject<HTMLHeadingElement | null>;
  sectionRef?: RefObject<HTMLElement | null>;
  /** Width of the tool while it is loading / showing a result. */
  maxWidthClassName?: string;
  /** Wider subtitle (two lines) and slightly larger models. */
  large?: boolean;
  /**
   * Home-page hero layout (desktop): the title and subtitle sit bottom-left in the hero,
   * and the models + prompt are bigger and centered.
   */
  copyBottomLeft?: boolean;
};

/** The hero is laid out on a 1440px frame, like the home page hero, and zoomed to fit the window. */
const FRAME_WIDTH = 1440;
const PHONE_MAX = 700;
const MIN_ZOOM = 0.6;

/**
 * Primary hero shared by every stylist / landing page: header, V-shape model stage,
 * prompt pill and occasions, then the cinematic loading + result flow.
 */
export default function StylistToolHeroSection({
  ariaLabel,
  title,
  subtitle,
  submitLabel = "Style me",
  chips,
  prompts,
  externalPrompt,
  externalPromptKey,
  externalGender,
  externalPhoto,
  titleRef,
  sectionRef,
  maxWidthClassName = "max-w-[720px]",
  large = false,
  copyBottomLeft = false,
}: StylistToolHeroSectionProps) {
  const [flowScreen, setFlowScreen] = useState<WtwFlowScreen>("input");
  const frameRef = useRef<HTMLDivElement>(null);
  const isInput = flowScreen === "input";

  // If a try-on result was active before reload, immediately stay on the result screen
  useEffect(() => {
    try {
      const raw =
        sessionStorage.getItem("slidez_active_tryon_result") ||
        localStorage.getItem("slidez_active_tryon_result");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          (parsed.tryOnFinalImageUrl ||
            (parsed.tryOnItems && parsed.tryOnItems.length > 0))
        ) {
          setFlowScreen("result");
        }
      }
    } catch {}
  }, []);

  // Fit the whole input screen (header, models, prompt, occasions) in the window's width and height.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || !isInput) return;

    const section = frame.parentElement;
    const fit = () => {
      const w = document.documentElement.clientWidth;
      if (w <= PHONE_MAX) {
        frame.style.removeProperty("--sx-k");
        section?.style.removeProperty("--sx-k");
        return;
      }
      const sectionPadTop = section ? parseFloat(getComputedStyle(section).paddingTop) || 0 : 0;
      frame.style.setProperty("--sx-k", "1");
      const h = frame.getBoundingClientRect().height;
      const availH = Math.max(320, window.innerHeight - sectionPadTop);
      const k = Math.max(MIN_ZOOM, Math.min(1, w / FRAME_WIDTH, availH / h));
      frame.style.setProperty("--sx-k", String(k));
      // the bottom-left copy sits outside the frame but zooms with it
      section?.style.setProperty("--sx-k", String(k));
    };

    fit();
    window.addEventListener("resize", fit);
    void document.fonts?.ready.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [isInput]);

  const header = (
    <header className={copyBottomLeft ? "sx-copy" : undefined}>
      <h1 ref={titleRef} className="sx-h1">
        {title}
      </h1>
      <div className="sx-lead">{subtitle}</div>
    </header>
  );

  return (
    <section
      ref={sectionRef}
      data-nav-theme="light-bg"
      aria-label={ariaLabel}
      className={`sx relative ${large ? "sx-lg" : ""} ${copyBottomLeft ? "sx-bl" : ""} ${
        isInput
          ? "sx-input"
          : `flex flex-col items-center text-center px-4 sm:px-6 ${
              flowScreen === "loading"
                ? "min-h-[calc(100vh-72px)] justify-center py-20 pb-16"
                : "pt-28 pb-16 min-h-[920px]"
            }`
      }`}
    >
      {isInput && copyBottomLeft && header}
      <div
        ref={frameRef}
        className={isInput ? "sx-fr" : `w-full ${maxWidthClassName} mx-auto`}
      >
        {isInput && !copyBottomLeft && header}

        <StylistTool
          externalPrompt={externalPrompt}
          externalPromptKey={externalPromptKey}
          externalGender={externalGender}
          externalPhoto={externalPhoto}
          submitLabel={submitLabel}
          chips={chips}
          prompts={prompts}
          lightTheme
          alwaysShowPicker
          heroStage
          onFlowScreenChange={setFlowScreen}
        />
      </div>
    </section>
  );
}

/** Embedded light tool (e.g. mid-page CTA sections). */
export function StylistToolSection({
  submitLabel = "Style me",
  chips,
  prompts,
  externalPrompt,
  externalPromptKey,
  className = "w-full max-w-[720px] mx-auto",
}: Pick<
  StylistToolHeroSectionProps,
  "submitLabel" | "chips" | "prompts" | "externalPrompt" | "externalPromptKey"
> & { className?: string }) {
  return (
    <div className={className}>
      <StylistTool
        externalPrompt={externalPrompt}
        externalPromptKey={externalPromptKey}
        submitLabel={submitLabel}
        chips={chips}
        prompts={prompts}
        lightTheme
        alwaysShowPicker
      />
    </div>
  );
}
