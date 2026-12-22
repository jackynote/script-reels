import { MONO, SANS } from "./fonts";
import type { StylePreset } from "./types";

/** Tech incidents / postmortems: dark terminal look, green accent, monospace labels. */
export const tech: StylePreset = {
  colors: {
    bg: "#0A0E13",
    bgGrid: "rgba(120, 160, 190, 0.06)",
    panel: "#111820",
    panelBorder: "#26323F",
    text: "#E6EDF3",
    muted: "#7D8B99",
    accent: "#3DDC97",
    accentSoft: "rgba(61, 220, 151, 0.16)",
    accent2: "#2B6CB0",
    error: "#FF4D4F",
    errorSoft: "rgba(255, 77, 79, 0.18)",
    highlight: "#FF4D4F",
    shade: "10, 14, 19",
  },
  fonts: { sans: SANS, label: MONO },
  terminal: true,
  radius: 20,
  background: "network",
  sectionLabels: {
    hook: "INCIDENT",
    context: "CONTEXT",
    events: "WHAT HAPPENED",
    rootcause: "ROOT CAUSE",
    lesson: "LESSON",
  },
  signatureIcon: "terminal",
};
