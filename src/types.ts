/**
 * Format of `public/episodes/<slug>/script.json`.
 * Each episode only needs this file (plus a generated voiceover), no code changes.
 */

export type SectionName = "hook" | "context" | "events" | "rootcause" | "lesson";

/**
 * Icon name from the series icon set (see src/icons.ts or the README),
 * e.g. "server", "database", "bot", "key", "landmark".
 */
export type IconSpec = string;

/** A box in the diagram: a short string, or an object with a subline and an icon. */
export type BoxSpec = string | { label: string; sub?: string; icon?: IconSpec };

/**
 * Animated background: a code-drawn style, or your own video in public/
 * (dim = darkening overlay 0..1, blur = blur radius in px).
 */
export type BackgroundSpec =
  | "network"
  | "grid"
  | "logs"
  | "aurora"
  | "bokeh"
  | "waves"
  | "plain"
  | { video: string; dim?: number; blur?: number; from?: number };

/**
 * B-roll: a short video clip playing as the background behind a scene's text frame.
 * `src` is a file name in public/episodes/<episode>/broll/ (this folder is gitignored).
 * Short form: "server-room.mp4". Use an object when you need to tweak it:
 *  - from: start offset into the clip, in seconds (default 0)
 *  - dim:  darkening overlay 0..1 (default 0.55)
 *  - blur: blur radius in px (default 3)
 * The clip loops if shorter than the scene, is trimmed if longer, and is always muted.
 */
export type BrollSpec = string | { src: string; from?: number; dim?: number; blur?: number };

export interface BaseScene {
  /** The scene's Vietnamese narration, sentences under 20 words. Also the subtitle source. */
  text: string;
  /** Section within the 5-part structure, shown as a small label at the top. */
  section?: SectionName;
  /**
   * Timestamps (seconds). Optional: once `npm run tts` has run,
   * timestamps come from the real voiceover in captions.json.
   */
  start?: number;
  end?: number;
  /** Override the background for this scene. Consecutive scenes with the same background play it continuously. */
  background?: BackgroundSpec;
  /** B-roll clip playing as this scene's background (takes precedence over `background`). */
  broll?: BrollSpec;
}

export interface HookScene extends BaseScene {
  type: "hook";
  visual: {
    counter: {
      from?: number;
      to: number;
      prefix?: string;
      suffix?: string;
      /** "compact" = "440 million", "full" = "440,000,000". Default compact. */
      format?: "compact" | "full";
      /** Color the number red when it is damage caused by the failure. Defaults to the accent color. */
      tone?: "accent" | "error";
    };
    /** Small line of text below the number, e.g. "in 45 minutes". */
    subline?: string;
    /** Large icon above the number (optional). */
    icon?: IconSpec;
  };
}

export interface DiagramScene extends BaseScene {
  type: "diagram";
  visual: {
    /** Boxes stacked top to bottom, connected by arrows. At most 5 boxes. */
    boxes: BoxSpec[];
    /** Data dots flowing between the boxes. Default true. */
    flow?: boolean;
    /** Label of the failing box: turns red. */
    error?: string | null;
    /** Label of the box to circle (used for the root cause section). */
    highlight?: string | null;
    /** Timeline bar above the frame (used for the events section). */
    timeline?: { marks: string[]; active: number };
    /** One line of emphasis text below the diagram (optional). */
    note?: string;
  };
}

/** A checklist line: a string, or an object with an icon before the text. */
export type ChecklistItem = string | { text: string; icon?: IconSpec };

export interface LessonScene extends BaseScene {
  type: "lesson";
  visual: {
    checklist: ChecklistItem[];
    /** Question at the end of the video to drive comments. */
    question: string;
  };
}

/**
 * The channel's greeting to viewers (channel name + tagline). Usually no need to write it:
 * it is auto-inserted after the hook from src/series.ts. Write it by hand to customize the wording for one episode.
 */
export interface SignatureScene extends BaseScene {
  type: "signature";
  visual?: {
    /** Defaults to SERIES.name / SERIES.tagline. */
    name?: string;
    tagline?: string;
  };
}

export type Scene = HookScene | DiagramScene | LessonScene | SignatureScene;

export interface Source {
  title: string;
  url: string;
  /** true once the source page has been opened and read. */
  opened?: boolean;
}

export interface EpisodeScript {
  id: string;
  title: string;
  /**
   * Visual style preset for the episode's domain, e.g. "tech" (default) or "travel".
   * Sets colors, fonts, label look, default background and section labels. See src/styles/.
   */
  style?: string;
  /** true = draft, figures not yet verified. The video gets a warning banner. */
  unverified?: boolean;
  /** Default background for the whole episode. Defaults to the style's background ("network" for tech). */
  background?: BackgroundSpec;
  /** false = don't auto-insert the channel signature scene after the hook. On by default. */
  signature?: boolean;
  /**
   * Override the small section labels for this episode, e.g. { "hook": "3 DAYS" }.
   * Sections you leave out keep the labels of the episode's style (src/styles/).
   */
  sectionLabels?: Partial<Record<SectionName, string>>;
  scenes: Scene[];
  sources?: Source[];
  /** Figures that are still estimates. */
  estimates?: string[];
}

/** One subtitle word, times in seconds. */
export interface CaptionWord {
  text: string;
  start: number;
  end: number;
}

/**
 * The `captions.json` file generated by `npm run tts` (or `npm run captions`)
 * from ElevenLabs character timestamps.
 */
export interface CaptionsFile {
  durationInSeconds: number;
  scenes: { start: number; end: number }[];
  words: CaptionWord[];
}

export interface TimedScene {
  scene: Scene;
  start: number;
  end: number;
}
