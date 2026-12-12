/** Toàn bộ màu, font, kích thước khung và vùng an toàn nằm ở đây. */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Font đóng gói sẵn trong public/fonts (giấy phép OFL) để render không cần mạng.
 * Be Vietnam Pro: thiết kế cho tiếng Việt. JetBrains Mono: cho con số và nhãn kỹ thuật.
 */
const SANS = "Be Vietnam Pro";
const MONO = "JetBrains Mono";

for (const [weight, file] of [
  ["500", "BeVietnamPro-Medium.ttf"],
  ["700", "BeVietnamPro-Bold.ttf"],
  ["800", "BeVietnamPro-ExtraBold.ttf"],
] as const) {
  loadFont({ family: SANS, url: staticFile(`fonts/${file}`), weight, format: "truetype" });
}
loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800", format: "truetype" });

export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/**
 * Vùng an toàn của Reels (px trên khung 1080×1920).
 * Phía dưới có caption, tên kênh và thanh nhạc; mép phải có nút thích,
 * bình luận, chia sẻ; phía trên có thanh tiêu đề.
 * Nếu chạy quảng cáo (Meta khuyên chừa khoảng 35% phía dưới), tăng bottom lên ~670.
 */
export const SAFE = {
  top: 220,
  bottom: 420,
  left: 72,
  right: 150,
} as const;

/** Vùng nội dung còn lại sau khi trừ vùng an toàn. */
export const CONTENT = {
  x: SAFE.left,
  y: SAFE.top,
  width: VIDEO.width - SAFE.left - SAFE.right,
  height: VIDEO.height - SAFE.top - SAFE.bottom,
} as const;

/** Phụ đề nằm ngay trên vùng an toàn phía dưới. */
export const SUBTITLE_BAND = {
  height: 230,
} as const;

export const COLORS = {
  bg: "#0A0E13",
  bgGrid: "rgba(120, 160, 190, 0.06)",
  panel: "#111820",
  panelBorder: "#26323F",
  text: "#E6EDF3",
  muted: "#7D8B99",
  /** Màu nhấn duy nhất của series. */
  accent: "#3DDC97",
  accentSoft: "rgba(61, 220, 151, 0.16)",
  /** Chỉ dùng cho lỗi. */
  error: "#FF4D4F",
  errorSoft: "rgba(255, 77, 79, 0.18)",
} as const;

export const FONTS = {
  sans: `"${SANS}", system-ui, sans-serif`,
  mono: `"${MONO}", ui-monospace, monospace`,
} as const;

export const SECTION_LABELS: Record<string, string> = {
  hook: "SỰ CỐ",
  context: "BỐI CẢNH",
  events: "DIỄN BIẾN",
  rootcause: "NGUYÊN NHÂN GỐC",
  lesson: "BÀI HỌC",
};

/** Vùng vẽ hình chính: dưới nhãn phần, trên dải phụ đề. */
export const STAGE = {
  x: CONTENT.x,
  y: CONTENT.y + 80,
  width: CONTENT.width,
  height: CONTENT.height - 80 - SUBTITLE_BAND.height - 20,
} as const;
