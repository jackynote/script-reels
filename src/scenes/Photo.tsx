import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { useStyle } from "../components/StyleContext";
import { STAGE, VIDEO } from "../theme";
import type { PhotoScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Full-frame photo scene: the photo (the scene's background) is the content, with a title and subline
 * rising in over a soft dark gradient at the bottom of the stage, just above the subtitles.
 */
export const Photo: React.FC<{ scene: PhotoScene }> = ({ scene }) => {
  const { colors, fonts } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { title, subline, icon } = scene.visual;
  const titleIn = interpolate(frame, [0.3 * fps, 0.8 * fps], [0, 1], clamp);
  const subIn = interpolate(frame, [0.6 * fps, 1.1 * fps], [0, 1], clamp);
  const bottom = STAGE.y + STAGE.height;
  const fontSize = Math.min(104, (STAGE.width / Math.max(title.length, 1)) * 1.75);

  return (
    <>
      {/* Gradient behind the title, from the middle of the frame down past the subtitles */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: VIDEO.width,
          top: bottom - 520,
          height: VIDEO.height - (bottom - 520),
          background: `linear-gradient(180deg, transparent 0%, rgba(${colors.shade}, 0.75) 45%, rgba(${colors.shade}, 0.9) 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: STAGE.x,
          width: STAGE.width,
          bottom: VIDEO.height - bottom,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: titleIn,
            transform: `translateY(${(1 - titleIn) * 40}px)`,
          }}
        >
          {icon ? <SceneIcon name={icon} size={fontSize * 0.8} color={colors.accent} delay={0.3 * fps} /> : null}
          <div
            style={{
              fontFamily: fonts.sans,
              fontWeight: 800,
              fontSize,
              lineHeight: 1.05,
              color: colors.text,
              textShadow: "0 4px 24px rgba(0, 0, 0, 0.6)",
            }}
          >
            {title}
          </div>
        </div>
        <div style={{ width: 120 * titleIn, height: 6, borderRadius: 3, background: colors.accent }} />
        {subline ? (
          <div
            style={{
              opacity: subIn,
              transform: `translateY(${(1 - subIn) * 20}px)`,
              fontFamily: fonts.label,
              fontWeight: 700,
              fontSize: 44,
              color: colors.accent,
              textShadow: "0 2px 12px rgba(0, 0, 0, 0.6)",
            }}
          >
            {subline}
          </div>
        ) : null}
      </div>
    </>
  );
};
