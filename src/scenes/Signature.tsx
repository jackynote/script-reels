import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { SERIES } from "../series";
import { STAGE } from "../theme";
import type { SignatureScene } from "../types";
import { useStyle } from "../components/StyleContext";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Channel signature: a black box with a blinking REC light (terminal styles) or a round icon badge
 * (other styles), the channel name, a typed-out tagline, then a trail of footprints running off
 * (leading into the context section).
 */
export const Signature: React.FC<{ scene: SignatureScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const { colors: COLORS, fonts: FONTS, terminal, signatureIcon } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const name = scene.visual?.name ?? SERIES.name;
  const tagline = scene.visual?.tagline ?? SERIES.tagline;

  const boxIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const recOn = Math.floor(frame / (fps * 0.5)) % 2 === 0;
  const scan = (frame / (fps * 1.6)) % 1;

  const nameIn = interpolate(frame, [0.35 * fps, 0.9 * fps], [0, 1], clamp);
  const typed = Math.floor(interpolate(frame, [1.0 * fps, 2.4 * fps], [0, tagline.length], clamp));
  const cursorOn = Math.floor(frame / (fps / 2)) % 2 === 0;

  // Footprints appear in the second half of the scene, when the narration reaches "follow my footsteps".
  const steps = 7;
  const trailStart = Math.max(2.4 * fps, durationInFrames * 0.55);
  const trailEnd = Math.max(trailStart + fps, durationInFrames - 0.4 * fps);
  const trail = interpolate(frame, [trailStart, trailEnd], [0, steps], clamp);

  const box = 300;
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
        gap: 44,
      }}
    >
      {terminal ? (
        /* Black box */
        <div
          style={{
            position: "relative",
            width: box,
            height: box * 0.78,
            borderRadius: 28,
            background: "linear-gradient(160deg, #161D26 0%, #05070A 100%)",
            border: `3px solid ${COLORS.accent}`,
            boxShadow: `0 0 ${50 * boxIn}px ${COLORS.accent}44, inset 0 0 40px #000`,
            transform: `scale(${0.6 + 0.4 * boxIn})`,
            opacity: boxIn,
            overflow: "hidden",
          }}
        >
          {/* Scan line, as if reading data */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${scan * 100}%`,
              height: 4,
              background: `linear-gradient(90deg, transparent, ${COLORS.accent}aa, transparent)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 22,
              left: 24,
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: FONTS.label,
              fontWeight: 700,
              fontSize: 26,
              color: COLORS.muted,
              letterSpacing: 2,
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: COLORS.error,
                opacity: recOn ? 1 : 0.25,
                boxShadow: recOn ? `0 0 14px ${COLORS.error}` : "none",
              }}
            />
            REC
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: FONTS.label,
              fontWeight: 800,
              fontSize: 96,
              color: COLORS.accent,
              textShadow: `0 0 30px ${COLORS.accent}66`,
            }}
          >
            {"</>"}
          </div>
        </div>
      ) : (
        /* Round badge with the style's icon */
        <div
          style={{
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: COLORS.accentSoft,
            border: `4px solid ${COLORS.accent}`,
            boxShadow: `0 0 ${60 * boxIn}px ${COLORS.accent}44`,
            transform: `scale(${0.6 + 0.4 * boxIn})`,
            opacity: boxIn,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <SceneIcon name={signatureIcon} size={140} color={COLORS.accent} strokeWidth={1.75} />
        </div>
      )}

      {/* Channel name */}
      <div
        style={{
          opacity: nameIn,
          transform: `translateY(${(1 - nameIn) * 30}px)`,
          fontFamily: FONTS.sans,
          fontWeight: 800,
          fontSize: Math.min(120, STAGE.width / (name.length * 0.62)),
          letterSpacing: 4,
          color: COLORS.text,
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </div>

      {/* Typed-out tagline */}
      <div
        style={{
          minHeight: 50,
          fontFamily: FONTS.label,
          fontWeight: 700,
          fontSize: 40,
          color: COLORS.accent,
          textAlign: "center",
        }}
      >
        {terminal ? "> " : null}
        {tagline.slice(0, typed)}
        {terminal ? <span style={{ opacity: cursorOn ? 1 : 0 }}>_</span> : null}
      </div>

      {/* Footprint trail */}
      <div style={{ display: "flex", gap: 34, height: 70, alignItems: "center" }}>
        {Array.from({ length: steps }, (_, i) => {
          const o = interpolate(trail - i, [0, 0.6], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{
                width: 22,
                height: 34,
                borderRadius: "50% 50% 45% 45%",
                background: COLORS.accent,
                opacity: o * (0.35 + (0.65 * (i + 1)) / steps),
                transform: `translateY(${i % 2 === 0 ? -14 : 14}px) rotate(90deg) scale(${0.7 + 0.3 * o})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
