import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TIMELINE_HEIGHT } from "../layout";
import { STAGE } from "../theme";
import { useStyle } from "../components/StyleContext";

export { TIMELINE_HEIGHT };

/** Timeline bar of time points above the frame; the current point lights up. */
export const Timeline: React.FC<{ marks: string[]; active: number; animate: boolean }> = ({
  marks,
  active,
  animate,
}) => {
  const { colors: COLORS, fonts: FONTS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = marks.length;
  if (n === 0) return null;
  const pad = 40;
  const usable = STAGE.width - pad * 2;
  const xAt = (i: number) => pad + (n === 1 ? usable / 2 : (usable * i) / (n - 1));

  const fromIdx = animate ? Math.max(0, active - 1) : active;
  const idx = interpolate(frame, [0, 0.5 * fps], [fromIdx, active], {
    extrapolateRight: "clamp",
  });
  const fillX = n === 1 ? xAt(0) : pad + (usable * idx) / (n - 1);
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 2);

  return (
    <div style={{ position: "absolute", left: STAGE.x, top: STAGE.y, width: STAGE.width, height: TIMELINE_HEIGHT }}>
      <div style={{ position: "absolute", left: pad, width: usable, top: 30, height: 4, background: COLORS.panelBorder }} />
      <div style={{ position: "absolute", left: pad, width: fillX - pad, top: 30, height: 4, background: COLORS.accent }} />
      {marks.map((m, i) => {
        const isActive = i === active;
        const done = i <= idx + 0.01;
        const size = isActive ? 26 : 18;
        return (
          <div key={i}>
            <div
              style={{
                position: "absolute",
                left: xAt(i) - size / 2,
                top: 32 - size / 2,
                width: size,
                height: size,
                borderRadius: size,
                background: done ? COLORS.accent : COLORS.bg,
                border: `3px solid ${done ? COLORS.accent : COLORS.panelBorder}`,
                boxShadow: isActive ? `0 0 ${12 + 14 * pulse}px ${COLORS.accent}` : "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: xAt(i) - 100,
                width: 200,
                top: 58,
                textAlign: "center",
                fontFamily: FONTS.label,
                fontWeight: 700,
                fontSize: isActive ? 34 : 26,
                color: isActive ? COLORS.text : COLORS.muted,
              }}
            >
              {m}
            </div>
          </div>
        );
      })}
    </div>
  );
};
