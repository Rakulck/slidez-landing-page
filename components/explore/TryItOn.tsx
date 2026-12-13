"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TRYON_PHOTO_KEY, type Look } from "@/lib/explore-looks";
import AvatarPicker, { useAvatarPicker } from "./AvatarPicker";

/**
 * "Try it on": pick an AI avatar or your own photo (in the AI Stylist's V), edit the
 * prompt, and hand over to /ai-stylist.
 */
export default function TryItOn({ look, occasion }: { look: Look; occasion: string }) {
  const router = useRouter();
  const picker = useAvatarPicker(look.audience);
  const { gender, photo, selected, error, setError } = picker;
  const [edited, setEdited] = useState<string | null>(null);

  const defaultPrompt = `Style this look for ${occasion.toLowerCase()}: ${look.caption.toLowerCase()}`;
  const prompt = edited ?? defaultPrompt;

  const submit = () => {
    const params = new URLSearchParams({
      prompt: prompt.trim() || defaultPrompt,
      g: gender === "men" ? "m" : "w",
    });
    if (selected?.isPhoto && photo) {
      try {
        sessionStorage.setItem(TRYON_PHOTO_KEY, photo);
        params.set("photo", "1");
      } catch {
        setError("That photo is too large to send. Try a smaller one.");
        return;
      }
    }
    router.push(`/ai-stylist?${params}`);
  };

  return (
    <div className="lk-tryon">
      <p className="lk-eyebrow lk-pick">Pick an avatar or photo</p>

      <AvatarPicker picker={picker} />

      <div className="lk-prwrap">
        <form
          className="lk-pr"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <svg className="lk-spark" viewBox="0 0 24 24" fill="#0a0a0a" aria-hidden="true">
            <path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5C7.1 11.3 11.3 7.1 12 1.5z" />
          </svg>
          <label className="ex-sr" htmlFor="lk-prompt">
            What the AI stylist will build
          </label>
          <input id="lk-prompt" type="text" autoComplete="off" value={prompt} onChange={(e) => setEdited(e.target.value)} />
          <button
            className="lk-go"
            type="submit"
            aria-label={selected?.isPhoto ? "Style it on your photo" : "Style it on this avatar"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
        {!error && (
          <p className="lk-cue" aria-hidden="true">
            Click to try this look on
          </p>
        )}
      </div>

      {error && (
        <p className="lk-err" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
