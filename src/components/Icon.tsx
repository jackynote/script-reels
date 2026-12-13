import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ICONS, isIconName } from "../icons";

/**
 * Icon nét của Lucide, xuất hiện bằng cách bật lên và vẽ dần từng nét.
 * Tên không có trong src/icons.ts thì không vẽ gì (npm run check sẽ báo).
 */
export const SceneIcon: React.FC<{
  name: string | undefined;
  size: number;
  color: string;
  /** Khung hình (tính từ đầu Sequence) bắt đầu hiện. */
  delay?: number;
  /** false = hiện sẵn, không chạy hiệu ứng (cảnh nối tiếp cùng sơ đồ). */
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

  // Nét trong khung 24×24 của Lucide đều ngắn hơn DASH, nên dashoffset DASH → 0 vẽ hết mọi nét.
  // stroke-dasharray/dashoffset là thuộc tính kế thừa, đặt ở thẻ svg là áp cho mọi nét con.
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
