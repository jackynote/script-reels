import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { STAGE } from "../theme";
import type { ChecklistItem, LessonScene } from "../types";
import { useStyle } from "../components/StyleContext";

const itemText = (it: ChecklistItem) => (typeof it === "string" ? it : it.text);
const itemIcon = (it: ChecklistItem) => (typeof it === "string" ? undefined : it.icon);

/** Lesson for devs: checklist items appear one by one, with a comment-bait question at the end. */
export const Lesson: React.FC<{ scene: LessonScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const { colors: COLORS, fonts: FONTS, terminal } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = scene.visual.checklist.slice(0, 4);
  // The checklist takes roughly the first 55% of the scene; the question appears at 60%.
  const step = Math.max(0.5 * fps, (durationInFrames * 0.55) / Math.max(items.length, 1));
  const qAt = Math.max(durationInFrames * 0.6, items.length * step);
  const q = spring({ frame: frame - qAt, fps, config: { damping: 14 } });

  return (
    <div
      style={{
        position: "absolute",
        left: STAGE.x,
        top: STAGE.y,
        width: STAGE.width,
        height: STAGE.height,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 34,
      }}
    >
      {items.map((item, i) => {
        const at = i * step;
        const enter = spring({ frame: frame - at, fps, config: { damping: 14 } });
        const tick = interpolate(frame - at, [6, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              opacity: enter,
              transform: `translateX(${(1 - enter) * -40}px)`,
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                width: 58,
                height: 58,
                borderRadius: terminal ? 12 : 29,
                border: `4px solid ${COLORS.accent}`,
                background: tick > 0.5 ? COLORS.accentSoft : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={36} height={36} viewBox="0 0 36 36">
                <path
                  d="M6 19 L15 27 L30 9"
                  fill="none"
                  stroke={COLORS.accent}
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={40}
                  strokeDashoffset={40 * (1 - tick)}
                />
              </svg>
            </div>
            {itemIcon(item) ? <SceneIcon name={itemIcon(item)} size={52} color={COLORS.accent} delay={at + 4} /> : null}
            <div style={{ fontFamily: FONTS.sans, fontWeight: 700, fontSize: 46, lineHeight: 1.2, color: COLORS.text }}>
              {itemText(item)}
            </div>
          </div>
        );
      })}

      <div
        style={{
          marginTop: 30,
          opacity: q,
          transform: `scale(${0.9 + 0.1 * q})`,
          border: `4px solid ${COLORS.accent}`,
          borderRadius: terminal ? 22 : 32,
          padding: "28px 32px",
          background: COLORS.accentSoft,
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: 48,
          lineHeight: 1.25,
          color: COLORS.text,
        }}
      >
        {terminal ? <span style={{ fontFamily: FONTS.label, color: COLORS.accent }}>{"?> "}</span> : null}
        {scene.visual.question}
      </div>
    </div>
  );
};
