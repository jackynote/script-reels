import { AbsoluteFill } from "remotion";
import { COLORS } from "../theme";

/** Shared backdrop for brand images: dark background, faint grid, vignette. */
export const BrandBackdrop: React.FC<{ grid?: number; glow?: string }> = ({ grid = 54, glow = "50% 45%" }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${COLORS.bgGrid} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.bgGrid} 1px, transparent 1px)`,
        backgroundSize: `${grid}px ${grid}px`,
      }}
    />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at ${glow}, ${COLORS.accentSoft} 0%, transparent 55%)`, opacity: 0.55 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.65) 100%)" }} />
  </AbsoluteFill>
);

/** Heartbeat line: flat (green), then one incident spike (red), then flat again. */
export const heartbeatPath = (x0: number, x1: number, y: number, amp: number) => {
  const w = x1 - x0;
  const a = x0 + w * 0.38;
  const pts = [
    [a, y],
    [a + w * 0.04, y - amp * 0.25],
    [a + w * 0.07, y],
    [a + w * 0.1, y + amp * 0.35],
    [a + w * 0.14, y - amp],
    [a + w * 0.18, y + amp * 0.75],
    [a + w * 0.21, y],
  ];
  return {
    before: `M ${x0} ${y} L ${a} ${y}`,
    spike: `M ${pts.map((p) => p.join(" ")).join(" L ")}`,
    after: `M ${pts[pts.length - 1][0]} ${y} L ${x1} ${y}`,
  };
};
