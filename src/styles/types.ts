/** Shape of a visual style preset. No Remotion dependency: shared with npm run check. */
import type { BackgroundSpec, SectionName } from "../types";

export interface StylePreset {
  colors: {
    bg: string;
    bgGrid: string;
    panel: string;
    panelBorder: string;
    text: string;
    muted: string;
    /** The main accent color (hex #RRGGBB: it is blended with other colors). */
    accent: string;
    accentSoft: string;
    /** Second color, used by the "aurora", "bokeh" and "waves" backgrounds. */
    accent2: string;
    /** Errors only (failing diagram box, hook counters with tone "error", alarm border). */
    error: string;
    errorSoft: string;
    /** Circle drawn around the diagram's `highlight` box (the root cause in tech, the must-do in travel). */
    highlight: string;
    /** "r, g, b" of the dark overlay behind subtitles and over background videos. */
    shade: string;
  };
  fonts: {
    /** Body text, box labels, subtitles. */
    sans: string;
    /** Big numbers, small labels, sublines, timeline marks. */
    label: string;
  };
  /**
   * true = terminal look: "> LABEL_" with a blinking cursor, "?>" before the closing question,
   * the black-box signature. false = rounded pill labels and a clean signature card.
   */
  terminal: boolean;
  /** Corner radius of diagram boxes, px. */
  radius: number;
  /** Background used when the episode and the scene don't set one. */
  background: BackgroundSpec;
  /** Section labels; an episode's `sectionLabels` still overrides them. */
  sectionLabels: Record<SectionName, string> & Partial<Record<string, string>>;
  /** Large icon on the signature scene when `terminal` is false. */
  signatureIcon: string;
  /** Small icons drifting faintly in the background of every scene, for a livelier feel. Empty = none. */
  decor?: string[];
}
