/**
 * Xử lý phụ đề, dùng chung cho code Remotion (trình duyệt) và script Node.
 * Không import gì ngoài types để chạy được ở cả hai nơi.
 */
import type {
  CaptionsFile,
  CaptionWord,
  EpisodeScript,
  TimedScene,
} from "../types";

/** Phần `alignment` trong response của ElevenLabs /with-timestamps. */
export interface ElevenLabsAlignment {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
}

/**
 * Tách lời thoại thành từ theo khoảng trắng, bỏ các audio tag dạng [pause],
 * [excited] của Eleven v3 vì chúng không được đọc thành tiếng.
 */
export const tokenize = (text: string): string[] =>
  text
    .replace(/\[[^\]]*\]/g, " ")
    .split(/\s+/)
    .map((w) => w.normalize("NFC"))
    .filter((w) => w.length > 0);

/** Gộp timestamp từng ký tự thành timestamp từng từ. */
export const alignmentToWords = (a: ElevenLabsAlignment): CaptionWord[] => {
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = a;
  if (characters.length !== starts.length || characters.length !== ends.length) {
    throw new Error(
      `alignment không hợp lệ: ${characters.length} ký tự, ${starts.length} start, ${ends.length} end`,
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
 * Chuyển alignment của cả bài đọc (các cảnh nối nhau bằng khoảng trắng)
 * thành captions.json: từng từ + mốc bắt đầu/kết thúc của từng cảnh.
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
      `[captions] Số từ trong kịch bản (${expected}) khác số từ trong alignment (${words.length}). ` +
        "Chia cảnh theo tỉ lệ, nên kiểm tra lại mốc thời gian trong Studio.",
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

/** Tốc độ đọc ước tính khi chưa có giọng: khoảng 3,5 âm tiết/giây. */
const WORDS_PER_SECOND = 3.5;

/**
 * Xác định mốc thời gian từng cảnh. Ưu tiên captions.json (giọng thật),
 * sau đó start/end trong script.json, cuối cùng là ước tính theo số từ.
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

/** Phụ đề giả (chia đều theo độ dài từ) để xem thử khi chưa có giọng đọc. */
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

/** Gom từ thành dòng phụ đề ngắn, dễ đọc trên điện thoại. */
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
  // Giữ dòng trên màn hình tới khi dòng sau bắt đầu (tối đa 0.6s) để đỡ nhấp nháy.
  for (let i = 0; i < lines.length; i++) {
    const next = lines[i + 1];
    lines[i].end = next ? Math.min(next.start, lines[i].end + 0.6) : lines[i].end + 0.6;
  }
  return lines;
};

const round = (n: number) => Math.round(n * 1000) / 1000;
