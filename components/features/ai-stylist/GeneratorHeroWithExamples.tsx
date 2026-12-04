"use client";

import { useState } from "react";
import Image from "next/image";
import StylistToolHeroSection, {
  type StylistToolHeroSectionProps,
} from "@/components/features/ai-stylist/StylistToolHeroSection";
import {
  GENERATOR_EXAMPLES,
  REFERENCE_IMAGE_LABEL,
  type GeneratorExample,
} from "@/lib/generator-examples";

type Props = Omit<
  StylistToolHeroSectionProps,
  "externalPrompt" | "externalPromptKey" | "belowPrompt"
> & { examples?: GeneratorExample[] };

/**
 * Hero + generator with compact prompt-to-outfit examples. Clicking an example only
 * prefills the existing prompt input (via externalPrompt); it never starts a generation.
 */
export default function GeneratorHeroWithExamples({
  examples = GENERATOR_EXAMPLES,
  ...heroProps
}: Props) {
  const [externalPrompt, setExternalPrompt] = useState("");
  const [externalPromptKey, setExternalPromptKey] = useState(0);

  const fillPrompt = (prompt: string) => {
    setExternalPrompt(prompt);
    setExternalPromptKey((k) => k + 1);
  };

  return (
    <StylistToolHeroSection
      {...heroProps}
      externalPrompt={externalPrompt}
      externalPromptKey={externalPromptKey}
      belowPrompt={
        examples.length > 0 ? (
          <div className="w-full max-w-[720px] mx-auto mt-5 mb-2 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400 mb-2.5">
              Try an example prompt
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {examples.map((ex) => (
                <li key={ex.occasion}>
                  <button
                    type="button"
                    onClick={() => fillPrompt(ex.prompt)}
                    className="w-full h-full flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-2.5 text-left hover:border-black/30 hover:shadow-md transition-all"
                  >
                    <span className="relative shrink-0 w-14 h-[72px] rounded-lg overflow-hidden bg-black/5">
                      <Image src={ex.resultImage.src} alt={ex.resultImage.alt} fill sizes="56px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-black">{ex.occasion}</span>
                      <span className="block text-xs text-black/55 leading-snug line-clamp-3">&ldquo;{ex.prompt}&rdquo;</span>
                      {ex.referenceImage && (
                        <span className="block mt-1.5 text-[10px] leading-snug text-black/40">{REFERENCE_IMAGE_LABEL}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null
      }
    />
  );
}
