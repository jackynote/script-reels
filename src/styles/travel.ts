import { SANS } from "./fonts";
import type { StylePreset } from "./types";

/** Travel / places: warm dusk palette, lantern-amber accent, no monospace, soft rounded shapes. */
export const travel: StylePreset = {
  colors: {
    bg: "#17121F",
    bgGrid: "rgba(255, 200, 150, 0.05)",
    panel: "#231B2D",
    panelBorder: "#3E3249",
    text: "#FFF6EC",
    muted: "#BCA9B8",
    accent: "#FFB547",
    accentSoft: "rgba(255, 181, 71, 0.16)",
    accent2: "#FF6F61",
    error: "#FF5A5F",
    errorSoft: "rgba(255, 90, 95, 0.18)",
    highlight: "#FFB547",
    shade: "23, 18, 31",
  },
  fonts: { sans: SANS, label: SANS },
  terminal: false,
  radius: 32,
  background: "bokeh",
  sectionLabels: {
    hook: "TRAVEL",
    context: "WHERE",
    events: "ITINERARY",
    rootcause: "MUST DO",
    lesson: "TIPS",
  },
  signatureIcon: "compass",
  decor: ["plane", "compass", "sailboat", "camera", "map-pin", "sun"],
};
