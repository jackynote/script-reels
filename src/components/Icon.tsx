import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ICONS, isIconName } from "../icons";

/**
 * Lucide line icon that pops in and draws itself stroke by stroke.
 * Names not in src/icons.ts render nothing (npm run check will flag them).
 */
export const SceneIcon: React.FC<{
  name: string | undefined;
  size: number;
  color: string;
  /** Frame (relative to the start of the Sequence) at which it starts appearing. */
  delay?: number;
  /** false = shown immediately, no animation (a follow-up scene with the same diagram). */
  animate?: boolean;
  strokeWidth?: number;
  glow?: boolean;
}> = ({ name, size, color, delay = 0, animate = true, strokeWidth = 2, glow = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!isIconName(name)) return null;
  const Icon = ICONS[name];

  const t = animate
    ? interpolate(frame - delay, [0, 0.7 * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const pop = animate
    ? interpolate(frame - delay, [0, 0.25 * fps, 0.45 * fps], [0.6, 1.08, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;
  const opacity = animate
    ? interpolate(frame - delay, [0, 0.15 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 1;

  // Every stroke in Lucide's 24×24 viewBox is shorter than DASH, so dashoffset DASH → 0 draws all strokes fully.
  // stroke-dasharray/dashoffset are inherited, so setting them on the svg element applies to every child stroke.
  const DASH = 120;
  return (
    <Icon
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      absoluteStrokeWidth={false}
      aria-hidden
      style={{
        flex: "0 0 auto",
        opacity,
        transform: `scale(${pop})`,
        strokeDasharray: t < 1 ? DASH : undefined,
        strokeDashoffset: t < 1 ? DASH * (1 - t) : undefined,
        filter: glow ? `drop-shadow(0 0 ${size * 0.18}px ${color}66)` : undefined,
      }}
    />
  );
};
