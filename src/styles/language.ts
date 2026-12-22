import { SANS } from "./fonts";
import type { StylePreset } from "./types";

/**
 * Language lessons and tips: deep ink-blue palette, sky-blue accent, soft rounded cards.
 * Has labels for the lesson scenes too (tip, vocab, quiz, answer, mistake, recap).
 */
export const language: StylePreset = {
  colors: {
    bg: "#0E1326",
    bgGrid: "rgba(138, 180, 255, 0.05)",
    panel: "#18203A",
    panelBorder: "#2E3A5E",
    text: "#F3F6FF",
    muted: "#A9B4D6",
    accent: "#8AB4FF",
    accentSoft: "rgba(138, 180, 255, 0.16)",
    accent2: "#B98CFF",
    error: "#FF5A6A",
    errorSoft: "rgba(255, 90, 106, 0.18)",
    highlight: "#8AB4FF",
    shade: "14, 19, 38",
  },
  fonts: { sans: SANS, label: SANS },
  terminal: false,
  radius: 32,
  background: "aurora",
  sectionLabels: {
    hook: "ENGLISH TIP",
    context: "THE RULE",
    events: "EXAMPLES",
    rootcause: "THE TRAP",
    lesson: "REMEMBER",
    tip: "THE RULE",
    vocab: "VOCAB",
    quiz: "YOUR TURN",
    answer: "ANSWER",
    mistake: "COMMON MISTAKE",
    recap: "RECAP",
  },
  signatureIcon: "languages",
  decor: ["message-square", "book-open", "spell-check", "sparkles"],
};
