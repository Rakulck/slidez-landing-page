import type { Gender } from "@/lib/slidezCallableFunctions";
import { WTW_PICKER_MODELS } from "@/lib/preset-models";

export type StageModel = {
  id: string;
  /** null for the empty "upload your photo" card, before a photo is picked. */
  src: string | null;
  alt: string;
  name: string;
};

/** The two AI models per gender shown in the V-shape hero stage. The first of each is the default front model. */
export const STAGE_MODELS: Record<Gender, StageModel[]> = {
  Women: WTW_PICKER_MODELS.Women.map((m) => ({ ...m, alt: `AI model ${m.name}` })),
  Men: WTW_PICKER_MODELS.Men.map((m) => ({ ...m, alt: `AI model ${m.name}` })),
};

export const STAGE_UPLOAD_ID = "upload";
