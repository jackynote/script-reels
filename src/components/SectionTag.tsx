import { useCurrentFrame, useVideoConfig } from "remotion";
import { CONTENT } from "../theme";
import type { SectionName } from "../types";
import { useStyle } from "./StyleContext";

/**
 * Small section label at the top of the frame. Terminal styles: a prompt, "> WHAT HAPPENED_".
 * Other styles: a rounded pill in the accent color.
 */
export const SectionTag: React.FC<{ section?: SectionName; labels?: Partial<Record<SectionName, string>> }> = ({
  section,
  labels,
}) => {
  const { colors, fonts, terminal, sectionLabels } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!section) return null;
  const label = labels?.[section] ?? sectionLabels[section] ?? section.toUpperCase();

  if (!terminal) {
    return (
      <div
        style={{
          position: "absolute",
          left: CONTENT.x,
          top: CONTENT.y - 6,
          padding: "10px 26px",
          borderRadius: 999,
          background: colors.accentSoft,
          border: `2px solid ${colors.accent}`,
          fontFamily: fonts.label,
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 3,
          color: colors.accent,
        }}
      >
        {label}
      </div>
    );
  }

  const cursorOn = Math.floor(frame / (fps / 2)) % 2 === 0;
  return (
    <div
      style={{
        position: "absolute",
        left: CONTENT.x,
        top: CONTENT.y,
        fontFamily: fonts.label,
        fontWeight: 700,
        fontSize: 34,
        letterSpacing: 2,
        color: colors.accent,
      }}
    >
      {"> "}
      {label}
      <span style={{ opacity: cursorOn ? 1 : 0 }}>_</span>
    </div>
  );
};
