import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { useStyle } from "../components/StyleContext";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { CompareScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Common mistake vs the fix: the wrong version appears and gets struck through, then the right version
 * slides in below it, then the reason.
 */
export const Compare: React.FC<{ scene: CompareScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const { colors, fonts, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { wrong, right, why } = scene.visual;
  const rightAt = Math.max(1.2 * fps, durationInFrames * 0.35);
  const whyAt = Math.max(rightAt + 0.6 * fps, durationInFrames * 0.6);
  const wrongIn = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const strike = interpolate(frame, [0.6 * fps, 1.0 * fps], [0, 1], clamp);
  const rightIn = spring({ frame: frame - rightAt, fps, config: { damping: 12, stiffness: 140 } });
  const whyIn = interpolate(frame, [whyAt, whyAt + 10], [0, 1], clamp);
  const textW = STAGE.width - 2 * 40 - 84 - 30;
  const size = Math.max(44, Math.min(76, ...[wrong, right].map((t) => textW / (textWidth(t, 1, "sans800") * 1.05))));

  const card = (text: string, good: boolean, t: number, struck: number) => {
    const c = good ? colors.accent : colors.error;
    return (
      <div
        style={{
          opacity: t,
          transform: `translateY(${(1 - t) * 50}px)`,
          display: "flex",
          alignItems: "center",
          gap: 30,
          padding: "38px 40px",
          borderRadius: radius,
          background: good ? colors.accentSoft : colors.errorSoft,
          border: `4px solid ${c}`,
        }}
      >
        <div
          style={{
            flex: "0 0 auto",
            width: 84,
            height: 84,
            borderRadius: 42,
            background: c,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SceneIcon name={good ? "check" : "x"} size={52} color={colors.bg} animate={false} />
        </div>
        <div style={{ position: "relative", fontFamily: fonts.sans, fontWeight: 800, fontSize: size, lineHeight: 1.15, color: colors.text }}>
          {text}
          {!good ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                top: "52%",
                height: 8,
                width: `${struck * 100}%`,
                borderRadius: 4,
                background: colors.error,
              }}
            />
          ) : null}
        </div>
      </div>
    );
  };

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
        gap: 30,
      }}
    >
      {card(wrong, false, wrongIn, strike)}
      <div style={{ display: "flex", justifyContent: "center", opacity: rightIn }}>
        <SceneIcon name="arrow-down" size={64} color={colors.muted} animate={false} />
      </div>
      {card(right, true, rightIn, 0)}
      {why ? (
        <div
          style={{
            marginTop: 16,
            opacity: whyIn,
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 44,
            lineHeight: 1.3,
            color: colors.text,
          }}
        >
          <SceneIcon name="sparkles" size={48} color={colors.accent} animate={false} />
          <span>{why}</span>
        </div>
      ) : null}
    </div>
  );
};
