import { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { chunkWords } from "../lib/captions";
import { SAFE, SUBTITLE_BAND, VIDEO } from "../theme";
import type { CaptionWord } from "../types";
import { useStyle } from "./StyleContext";

/**
 * Burned-in subtitles. Shows one short line at a time; the word being spoken switches to the accent color.
 * Words from the current scene's `keywords` are underlined in the accent color.
 * Sits just above the bottom safe area and leaves room on the right edge.
 */
export const Subtitles: React.FC<{ words: CaptionWord[]; emphasis?: Set<CaptionWord> }> = ({ words, emphasis }) => {
  const { colors: COLORS, fonts: FONTS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lines = useMemo(() => chunkWords(words), [words]);
  const line = lines.find((l) => t >= l.start && t < l.end);
  if (!line) return null;

  const appear = interpolate(t - line.start, [0, 0.12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        width: VIDEO.width - SAFE.left - SAFE.right,
        top: VIDEO.height - SAFE.bottom - SUBTITLE_BAND.height,
        height: SUBTITLE_BAND.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          opacity: appear,
          transform: `translateY(${(1 - appear) * 16}px)`,
          textAlign: "center",
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: 62,
          lineHeight: 1.25,
          color: COLORS.text,
          padding: "14px 26px",
          borderRadius: 18,
          backgroundColor: `rgba(${COLORS.shade}, 0.78)`,
        }}
      >
        {line.words.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.05;
          const key = !!emphasis?.has(w);
          return (
            <span
              key={i}
              style={{
                color: active || key ? COLORS.accent : COLORS.text,
                textDecoration: key ? "underline" : undefined,
                textDecorationThickness: key ? 6 : undefined,
                textUnderlineOffset: key ? 10 : undefined,
              }}
            >
              {w.text}
              {i < line.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
