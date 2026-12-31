import type { CaptionWord } from "../types";

const norm = (s: string) => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * Finds when a phrase is spoken in the scene [start, end) and returns the seconds from the start of the scene,
 * or null if it isn't there. Visuals tied to a phrase follow the real voiceover without hand-written timings.
 */
export const findCue = (words: readonly CaptionWord[], phrase: string | undefined, start: number, end: number): number | null => {
  const want = (phrase ?? "").split(/\s+/).map(norm).filter(Boolean);
  if (!want.length) return null;
  const inScene = words.filter((w) => w.start >= start - 0.05 && w.start < end);
  for (let i = 0; i + want.length <= inScene.length; i++) {
    if (want.every((x, k) => norm(inScene[i + k].text) === x)) return Math.max(0, inScene[i].start - start);
  }
  return null;
};
