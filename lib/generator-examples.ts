/**
 * Prompt-to-outfit examples shown under the prompt input on /ai-outfit-generator.
 *
 * IMPORTANT: only add an entry here once it is a genuine Slidez generation
 * (a real prompt run through the generator) and every product listed was
 * verified against the real result. Do NOT hand-write or mock entries.
 * While this array is empty the examples block does not render at all.
 *
 * Suggested occasions: work, date night, casual weekend.
 */
export type GeneratorExample = {
  /** Short label, e.g. "Work". */
  occasion: string;
  /** Exact prompt that produced the result; prefills the input on click. */
  prompt: string;
  /** Genuine Slidez result image (file in /public). */
  resultImage: { src: string; alt: string };
  /** Optional inspiration/reference photo used for the prompt. Shown with a disclaimer. */
  referenceImage?: { src: string; alt: string };
  /** Verified products from the real result. */
  products?: { name: string; brand: string }[];
};

export const GENERATOR_EXAMPLES: GeneratorExample[] = [];

export const REFERENCE_IMAGE_LABEL =
  "Inspiration only. Slidez finds similar pieces from real brands.";
