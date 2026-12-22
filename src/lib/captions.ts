/**
 * Subtitle processing, shared by the Remotion code (browser) and Node scripts.
 * Imports nothing but types so it runs in both places.
 */
import type {
  CaptionsFile,
  CaptionWord,
  EpisodeScript,
  TimedScene,
} from "../types";

/** The `alignment` part of the ElevenLabs /with-timestamps response. */
export interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

/**
 * Split narration into words on whitespace, dropping Eleven v3 audio tags such as [pause]
 * and [excited] since they are not spoken aloud.
 */
export const tokenize = (text: string): string[] =>
  text
    .replace(/\[[^\]]*\]/g, " ")
    .split(/\s+/)
    .map((w) => w.normalize("NFC"))
    .filter((w) => w.length > 0);

/** Merge per-character timestamps into per-word timestamps. */
export const alignmentToWords = (a: ElevenLabsAlignment): CaptionWord[] => {
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = a;
  if (characters.length !== starts.length || characters.length !== ends.length) {
    throw new Error(
      `invalid alignment: ${characters.length} characters, ${starts.length} starts, ${ends.length} ends`,
    );
  }
  const words: CaptionWord[] = [];
  let buf = "";
  let wStart = 0;
  let wEnd = 0;
  let depth = 0;
  const flush = () => {
    const text = buf.normalize("NFC");
    if (text.length > 0) words.push({ text, start: wStart, end: wEnd });
    buf = "";
  };
  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    if (ch === "[") {
      flush();
      depth++;
      continue;
    }
    if (ch === "]") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth > 0) continue;
    if (/\s/.test(ch)) {
      flush();
      continue;
    }
    if (buf.length === 0) wStart = starts[i];
    buf += ch;
    wEnd = ends[i];
  }
  flush();
  return words;
};

/**
 * Convert the alignment of the whole read (scenes joined by whitespace)
 * into captions.json: every word + each scene's start/end timestamps.
 */
export const alignmentToCaptions = (
  alignment: ElevenLabsAlignment,
  sceneTexts: string[],
  audioDurationInSeconds?: number,
): CaptionsFile => {
  const words = alignmentToWords(alignment);
  const lastEnd = words.length ? words[words.length - 1].end : 0;
  const durationInSeconds = round(Math.max(audioDurationInSeconds ?? 0, lastEnd + 0.4));

  const counts = sceneTexts.map((t) => tokenize(t).length);
  const expected = counts.reduce((s, c) => s + c, 0);
  if (expected !== words.length) {
    console.warn(
      `[captions] The script has ${expected} words but the alignment has ${words.length}. ` +
        "Scenes are split proportionally; check the scene timings in Studio.",
    );
  }

  const firstWordIdx: number[] = [];
  let acc = 0;
  for (const c of counts) {
    const idx = expected === words.length ? acc : Math.round((acc / Math.max(expected, 1)) * words.length);
    firstWordIdx.push(Math.min(idx, Math.max(words.length - 1, 0)));
    acc += c;
  }

  const sceneStarts = firstWordIdx.map((idx, i) => (i === 0 ? 0 : words[idx]?.start ?? 0));
  const scenes = sceneStarts.map((start, i) => ({
    start: round(start),
    end: round(i + 1 < sceneStarts.length ? sceneStarts[i + 1] : durationInSeconds),
  }));

  return {
    durationInSeconds,
    scenes,
    words: words.map((w) => ({ text: w.text, start: round(w.start), end: round(w.end) })),
  };
};

/** Estimated speaking rate before a voiceover exists: about 2.5 words/second (English narration). */
const WORDS_PER_SECOND = 2.5;

/**
 * Determine each scene's timestamps. Prefers captions.json (real voiceover),
 * then start/end in script.json, and finally an estimate from the word count.
 */
export const resolveTiming = (
  script: EpisodeScript,
  captions: CaptionsFile | null,
): { scenes: TimedScene[]; durationInSeconds: number } => {
  if (captions && captions.scenes.length === script.scenes.length) {
    return {
      scenes: script.scenes.map((scene, i) => ({ scene, ...captions.scenes[i] })),
      durationInSeconds: captions.durationInSeconds,
    };
  }
  let cursor = 0;
  const scenes = script.scenes.map((scene) => {
    const start = scene.start ?? cursor;
    const estimated = Math.max(2, tokenize(scene.text).length / WORDS_PER_SECOND + 0.4);
    const end = scene.end ?? start + estimated;
    cursor = end;
    return { scene, start, end };
  });
  return { scenes, durationInSeconds: cursor + 0.5 };
};

/** Placeholder subtitles (spread by word length) for previewing before a voiceover exists. */
export const estimateWords = (scenes: TimedScene[]): CaptionWord[] => {
  const out: CaptionWord[] = [];
  for (const { scene, start, end } of scenes) {
    const tokens = tokenize(scene.text);
    const span = Math.max(end - start - 0.3, 0.5);
    const weights = tokens.map((t) => t.length + 2);
    const total = weights.reduce((s, w) => s + w, 0);
    let t = start + 0.1;
    tokens.forEach((text, i) => {
      const d = (weights[i] / total) * span;
      out.push({ text, start: t, end: t + d });
      t += d;
    });
  }
  return out;
};

export interface CaptionLine {
  words: CaptionWord[];
  start: number;
  end: number;
}

/** Group words into short subtitle lines that are easy to read on a phone. */
export const chunkWords = (
  words: CaptionWord[],
  { maxWords = 8, maxChars = 38, maxGap = 0.45 } = {},
): CaptionLine[] => {
  const lines: CaptionLine[] = [];
  let cur: CaptionWord[] = [];
  const push = () => {
    if (cur.length) {
      lines.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
      cur = [];
    }
  };
  for (const w of words) {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((s, x) => s + x.text.length + 1, 0) + w.text.length;
    if (prev && (cur.length >= maxWords || chars > maxChars || w.start - prev.end > maxGap)) push();
    cur.push(w);
    if (/[.!?…:;,]$/.test(w.text)) push();
  }
  push();
  // Keep each line on screen until the next one starts (up to 0.6s) to reduce flicker.
  for (let i = 0; i < lines.length; i++) {
    const next = lines[i + 1];
    lines[i].end = next ? Math.min(next.start, lines[i].end + 0.6) : lines[i].end + 0.6;
  }
  return lines;
};

const round = (n: number) => Math.round(n * 1000) / 1000;

/** Lowercase word without punctuation, for matching keywords. */
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

/**
 * The caption words to emphasize: every run of words spoken during a scene that matches one of its
 * keywords as a whole phrase ("fewer people" marks "fewer people", not "people" alone).
 * Returns the words themselves, so Subtitles can test them by identity.
 */
export const emphasizedWords = (words: CaptionWord[], scenes: { start: number; end: number; keywords?: string[] }[]) => {
  const out = new Set<CaptionWord>();
  for (const sc of scenes) {
    const phrases = (sc.keywords ?? []).map((k) => k.split(/\s+/).map(norm).filter(Boolean)).filter((p) => p.length);
    if (!phrases.length) continue;
    const inScene = words.filter((w) => w.start >= sc.start && w.start < sc.end);
    for (let i = 0; i < inScene.length; i++)
      for (const p of phrases)
        if (p.every((tok, k) => inScene[i + k] && norm(inScene[i + k].text) === tok)) p.forEach((_, k) => out.add(inScene[i + k]));
  }
  return out;
};
