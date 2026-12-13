import type { BackgroundSpec, BrollSpec, EpisodeScript } from "../types";

/** Thư mục con chứa b-roll trong mỗi tập: public/episodes/<tập>/broll/. */
export const BROLL_DIR = "broll";
/** Định dạng video Remotion đọc được ổn định. */
export const BROLL_EXTS = [".mp4", ".mov", ".webm", ".m4v"] as const;
export const BROLL_DIM = 0.55;
export const BROLL_BLUR = 3;

const srcOf = (spec: BrollSpec) => (typeof spec === "string" ? spec : spec?.src);

/** Đường dẫn trong public/ của một clip b-roll. */
export const brollPath = (episode: string, src: string) =>
  `episodes/${episode}/${BROLL_DIR}/${src.replace(/^\.?\/+/, "")}`;

/** Đổi khai báo b-roll của cảnh thành nền video (cùng cơ chế với background.video). */
export const brollToBackground = (episode: string, spec: BrollSpec): BackgroundSpec => {
  const o = typeof spec === "string" ? { src: spec } : spec;
  return {
    video: brollPath(episode, o.src),
    dim: o.dim ?? BROLL_DIM,
    blur: o.blur ?? BROLL_BLUR,
    ...(o.from ? { from: o.from } : {}),
  };
};

/** Gán nền video cho các cảnh có `broll`. Cảnh không khai báo giữ nguyên. */
export const applyBroll = (script: EpisodeScript, episode: string): EpisodeScript => ({
  ...script,
  scenes: script.scenes.map((s) => (s.broll ? { ...s, background: brollToBackground(episode, s.broll) } : s)),
});

/** Lỗi khai báo (không kiểm tra file có tồn tại hay không). Rỗng = hợp lệ. */
export const brollProblems = (spec: unknown): string[] => {
  const out: string[] = [];
  if (typeof spec !== "string" && (typeof spec !== "object" || spec === null || Array.isArray(spec))) {
    return [`broll phải là tên file ("ten-clip.mp4") hoặc object { "src": "ten-clip.mp4" }.`];
  }
  const src = srcOf(spec as BrollSpec);
  if (typeof src !== "string" || !src.trim()) return [`broll thiếu tên file (src).`];
  if (src.split(/[\\/]/).includes("..") || /^([a-z]+:|\/)/i.test(src)) {
    out.push(`broll "${src}" phải là tên file trong thư mục ${BROLL_DIR}/ của tập, không dùng ".." hay đường dẫn tuyệt đối.`);
  }
  const ext = src.slice(src.lastIndexOf(".")).toLowerCase();
  if (!(BROLL_EXTS as readonly string[]).includes(ext)) {
    out.push(`broll "${src}" sai định dạng, chỉ nhận ${BROLL_EXTS.join(", ")}.`);
  }
  if (typeof spec === "object") {
    const o = spec as Record<string, unknown>;
    if (o.from !== undefined && !(typeof o.from === "number" && o.from >= 0)) out.push(`broll.from phải là số giây >= 0.`);
    if (o.dim !== undefined && !(typeof o.dim === "number" && o.dim >= 0 && o.dim <= 1)) out.push(`broll.dim phải từ 0 đến 1.`);
    if (o.blur !== undefined && !(typeof o.blur === "number" && o.blur >= 0)) out.push(`broll.blur phải là số px >= 0.`);
  }
  return out;
};
