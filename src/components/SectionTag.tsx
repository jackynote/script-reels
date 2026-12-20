import { useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, CONTENT, FONTS, SECTION_LABELS } from "../theme";
import type { SectionName } from "../types";

/** Small terminal-prompt-style label: "> DIỄN BIẾN_" (what happened) */
export const SectionTag: React.FC<{ section?: SectionName; labels?: Partial<Record<SectionName, string>> }> = ({
  section,
  labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!section) return null;
  const cursorOn = Math.floor(frame / (fps / 2)) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        left: CONTENT.x,
        top: CONTENT.y,
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 34,
        letterSpacing: 2,
        color: COLORS.accent,
      }}
    >
      {"> "}
      {labels?.[section] ?? SECTION_LABELS[section] ?? section.toUpperCase()}
      <span style={{ opacity: cursorOn ? 1 : 0 }}>_</span>
    </div>
  );
};
