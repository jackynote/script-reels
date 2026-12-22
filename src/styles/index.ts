/**
 * Visual style presets, one per content domain. An episode picks one with `"style"` in script.json;
 * without it, the channel default from src/series.ts (SERIES.defaultStyle) is used.
 * A preset sets the palette, fonts, label look, default background and section labels.
 *
 * Add a domain with `npm run new:style -- <name>` (creates src/styles/<name>.ts and registers it below),
 * then preview it in Remotion Studio with the "StyleSheet" composition. See docs/CUSTOMIZE.md.
 * No Remotion dependency: shared with npm run check.
 */
import { SERIES } from "../series";
import { tech } from "./tech";
import { travel } from "./travel";
import { language } from "./language";
// new:style imports (keep this line)
import type { StylePreset } from "./types";

export type { StylePreset } from "./types";

export const STYLES: Record<string, StylePreset> = {
  tech,
  travel,
  language,
  // new:style entries (keep this line)
};

export type StyleName = string;

export const isStyleName = (s: unknown): s is StyleName => typeof s === "string" && Object.hasOwn(STYLES, s);

/** The channel default (SERIES.defaultStyle), or "tech" if that name is unknown. */
export const DEFAULT_STYLE: StyleName = isStyleName(SERIES.defaultStyle) ? SERIES.defaultStyle : "tech";

/** The preset for an episode; unknown names fall back to the default (npm run check reports them). */
export const resolveStyle = (name: string | undefined): StylePreset =>
  STYLES[isStyleName(name) ? name : DEFAULT_STYLE];
