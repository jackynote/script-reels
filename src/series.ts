/**
 * Series-wide info: the channel name and the signature greeting to viewers.
 * Changes here apply to every episode (remember to re-run `npm run tts` so the voiceover matches).
 */
import type { EpisodeScript, SignatureScene } from "./types";

export const SERIES = {
  /** Channel name shown large on the signature frame. */
  name: "HỘP ĐEN IT",
  /** Small line of text below the channel name. */
  tagline: "Sự thật luôn để lại dấu vết",
  /** Signature narration, read right after the hook of every episode. */
  signature:
    "Chào mừng bạn đến với Hộp Đen IT, nơi sự thật trong ngành công nghệ luôn để lại dấu vết và bị phơi bày. Nào, giờ thì cùng theo dấu chân của tôi nhé.",
} as const;

/**
 * Insert the signature scene right after the first scene (the hook).
 * Skipped when the episode sets `"signature": false` or already has its own signature scene.
 * Everything that reads script.json (tts, captions, check, render) goes through this function
 * so the scene order always matches the voiceover.
 */
export const withSignature = (script: EpisodeScript): EpisodeScript => {
  if (script.signature === false) return script;
  if (script.scenes.some((s) => s.type === "signature")) return script;
  const scene: SignatureScene = { type: "signature", text: SERIES.signature };
  const at = script.scenes[0]?.type === "hook" ? 1 : 0;
  return { ...script, scenes: [...script.scenes.slice(0, at), scene, ...script.scenes.slice(at)] };
};
