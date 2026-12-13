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

export { CONTENT, SAFE, STAGE, SUBTITLE_BAND, VIDEO } from "./layout";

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
