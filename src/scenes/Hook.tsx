import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { formatCompact, formatFull } from "../lib/format";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { HookScene } from "../types";
import { useStyle } from "../components/StyleContext";

/** 3-second hook: a number rapidly counts up to its final value. */
export const Hook: React.FC<{ scene: HookScene }> = ({ scene }) => {
  const { colors: COLORS, fonts: FONTS, terminal } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { counter, subline, icon } = scene.visual;
  const from = counter.from ?? 0;

  const progress = interpolate(frame, [0, 1.6 * fps], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const value = from + (counter.to - from) * progress;
  const fmt = counter.format === "full" ? formatFull : formatCompact;
  const label = `${counter.prefix ?? ""}${fmt(value)}${counter.suffix ?? ""}`;
  // Width is fixed from the final value so the text doesn't jump while counting.
  const finalLabel = `${counter.prefix ?? ""}${fmt(counter.to)}${counter.suffix ?? ""}`;
  // Monospace: 0.6 em per character; proportional sans: measured glyph widths (+5% margin).
  const em = terminal ? finalLabel.length * 0.62 : textWidth(finalLabel, 1, "sans800") * 1.05;
  const fontSize = Math.min(190, STAGE.width / em);
  const color = counter.tone === "error" ? COLORS.error : COLORS.accent;

  const pop = spring({ frame: frame - 1.6 * fps, fps, config: { damping: 8, stiffness: 180 } });
  const scale = 1 + 0.06 * pop * (1 - Math.min(1, (frame - 1.6 * fps) / fps));
  const subIn = interpolate(frame, [0.8 * fps, 1.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
      }}
    >
      {icon ? <SceneIcon name={icon} size={170} color={color} strokeWidth={1.75} glow /> : null}
      <div
        style={{
          fontFamily: FONTS.label,
          fontWeight: terminal ? 700 : 800,
          fontSize,
          color,
          textShadow: `0 0 40px ${color}55`,
          transform: `scale(${scale})`,
          whiteSpace: "nowrap",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {label}
      </div>
      {subline ? (
        <div
          style={{
            opacity: subIn,
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 56,
            color: COLORS.text,
            textAlign: "center",
          }}
        >
          {subline}
        </div>
      ) : null}
    </div>
  );
};
