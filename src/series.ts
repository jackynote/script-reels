/**
 * Thông tin chung của series: tên kênh và đoạn signature chào khán giả.
 * Sửa ở đây là mọi tập đều đổi theo (nhớ chạy lại `npm run tts` để giọng đọc khớp).
 */
import type { EpisodeScript, SignatureScene } from "./types";

export const SERIES = {
  /** Tên kênh hiện to trên khung signature. */
  name: "HỘP ĐEN IT",
  /** Dòng chữ nhỏ dưới tên kênh. */
  tagline: "Sự thật luôn để lại dấu vết",
  /** Lời thoại signature, đọc ngay sau hook của mọi tập. */
  signature:
    "Chào mừng bạn đến với Hộp Đen IT, nơi sự thật trong ngành công nghệ luôn để lại dấu vết và bị phơi bày. Nào, giờ thì cùng theo dấu chân của tôi nhé.",
} as const;

/**
 * Chèn cảnh signature ngay sau cảnh đầu tiên (hook).
 * Bỏ qua khi tập đặt `"signature": false` hoặc đã tự viết cảnh signature.
 * Mọi nơi đọc script.json (tts, captions, check, render) đều đi qua hàm này
 * để thứ tự cảnh luôn khớp với giọng đọc.
 */
export const withSignature = (script: EpisodeScript): EpisodeScript => {
  if (script.signature === false) return script;
  if (script.scenes.some((s) => s.type === "signature")) return script;
  const scene: SignatureScene = { type: "signature", text: SERIES.signature };
  const at = script.scenes[0]?.type === "hook" ? 1 : 0;
  return { ...script, scenes: [...script.scenes.slice(0, at), scene, ...script.scenes.slice(at)] };
};
