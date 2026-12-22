/**
 * Readability checks for a style preset, used by npm test and npm run new:style.
 * Returns human-readable problems; an empty list means the preset is fine.
 */
import { isIconName } from "../icons";
import type { StylePreset } from "./types";

export const BACKGROUNDS = ["network", "grid", "logs", "aurora", "bokeh", "waves", "plain"];
const HEX = /^#[0-9a-fA-F]{6}$/;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** WCAG relative luminance. */
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** WCAG contrast ratio, 1..21. */
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hue = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};
const hueGap = (a: string, b: string) => {
  const d = Math.abs(hue(a) - hue(b));
  return Math.min(d, 360 - d);
};

export const styleProblems = (s: StylePreset): string[] => {
  const p: string[] = [];
  const c = s.colors;
  for (const k of ["bg", "panel", "panelBorder", "text", "muted", "accent", "accent2", "error", "highlight"] as const)
    if (!HEX.test(c[k])) p.push(`colors.${k} "${c[k]}" must be a #RRGGBB hex color (it is blended with other colors).`);
  if (!/^\d{1,3}, \d{1,3}, \d{1,3}$/.test(c.shade)) p.push(`colors.shade "${c.shade}" must look like "10, 14, 19" (r, g, b).`);
  if (p.length) return p;
  if (contrast(c.text, c.bg) < 7) p.push(`colors.text on colors.bg has contrast ${contrast(c.text, c.bg).toFixed(1)}:1, needs 7:1 for small text on a phone.`);
  if (contrast(c.text, c.panel) < 7) p.push(`colors.text on colors.panel (diagram boxes) has contrast ${contrast(c.text, c.panel).toFixed(1)}:1, needs 7:1.`);
  if (contrast(c.accent, c.bg) < 4.5) p.push(`colors.accent on colors.bg has contrast ${contrast(c.accent, c.bg).toFixed(1)}:1, needs 4.5:1 (labels and highlighted words use it).`);
  if (contrast(c.muted, c.panel) < 3.5) p.push(`colors.muted on colors.panel (box sublines) has contrast ${contrast(c.muted, c.panel).toFixed(1)}:1, needs 3.5:1.`);
  if (hueGap(c.accent, c.error) < 30)
    p.push(`colors.accent ${c.accent} is too close in hue to colors.error ${c.error} (${hueGap(c.accent, c.error).toFixed(0)}°): an error box wouldn't stand out. Move them at least 30° apart.`);
  if (typeof s.background === "string" && !BACKGROUNDS.includes(s.background)) p.push(`background "${s.background}" is unknown. Use one of: ${BACKGROUNDS.join(", ")}.`);
  if (!isIconName(s.signatureIcon)) p.push(`signatureIcon "${s.signatureIcon}" is not in src/icons.ts.`);
  for (const d of s.decor ?? []) if (!isIconName(d)) p.push(`decor icon "${d}" is not in src/icons.ts.`);
  for (const [k, v] of Object.entries(s.sectionLabels)) if (!v?.trim()) p.push(`sectionLabels.${k} is empty.`);
  return p;
};
