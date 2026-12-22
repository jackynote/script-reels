import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { PhotoImg } from "../components/Media";
import { useStyle } from "../components/StyleContext";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { RouteScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PIN = 124;

type Pt = { x: number; y: number };

/** Stops zigzag down the stage, alternating left and right. Shared shape for path, pins and labels. */
export const routePoints = (n: number): Pt[] =>
  Array.from({ length: n }, (_, i) => ({
    x: STAGE.x + STAGE.width * (i % 2 === 0 ? 0.2 : 0.8),
    y: STAGE.y + 90 + ((STAGE.height - 180) * i) / Math.max(1, n - 1),
  }));

/** Cubic segments leaving and entering each pin vertically, so the path never runs through a label. */
const segments = (pts: Pt[]) =>
  pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1];
    const k = (b.y - a.y) * 0.6;
    return [a, { x: a.x, y: a.y + k }, { x: b.x, y: b.y - k }, b] as const;
  });

const bez = (s: readonly [Pt, Pt, Pt, Pt], t: number): Pt => {
  const u = 1 - t;
  const f = (k: "x" | "y") => u * u * u * s[0][k] + 3 * u * u * t * s[1][k] + 3 * u * t * t * s[2][k] + t * t * t * s[3][k];
  return { x: f("x"), y: f("y") };
};

/** Sampled polyline of the whole path with cumulative lengths, to place the traveller by distance. */
const sample = (segs: ReturnType<typeof segments>) => {
  const pts: Pt[] = [];
  segs.forEach((s, si) => {
    for (let k = si === 0 ? 0 : 1; k <= 40; k++) pts.push(bez(s, k / 40));
  });
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, len, total: len[len.length - 1] || 1 };
};

const at = (s: ReturnType<typeof sample>, d: number): Pt => {
  let i = 1;
  while (i < s.len.length - 1 && s.len[i] < d) i++;
  const t = (d - s.len[i - 1]) / Math.max(1e-6, s.len[i] - s.len[i - 1]);
  return { x: s.pts[i - 1].x + (s.pts[i].x - s.pts[i - 1].x) * t, y: s.pts[i - 1].y + (s.pts[i].y - s.pts[i - 1].y) * t };
};

/**
 * Route: a path winds from stop to stop while a vehicle icon travels along it (over the first ~70% of
 * the scene); each stop's pin (icon or photo) pops in as the vehicle reaches it, with its label beside it.
 */
export const Route: React.FC<{ scene: RouteScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const { colors, fonts } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stops = scene.visual.stops.slice(0, 5);
  const n = stops.length;
  const pts = routePoints(n);
  const segs = segments(pts);
  const s = sample(segs);
  // One continuous path (a single M): SVG restarts the dash pattern at every subpath, which would break the reveal.
  const d = `M ${pts[0].x} ${pts[0].y} ` + segs.map((g) => `C ${g[1].x} ${g[1].y}, ${g[2].x} ${g[2].y}, ${g[3].x} ${g[3].y}`).join(" ");
  const travelEnd = Math.max(0.3 * fps + fps, durationInFrames * 0.7);
  const p = interpolate(frame, [0.3 * fps, travelEnd], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const here = at(s, p * s.total);
  // Distance along the path at which the vehicle reaches stop i.
  const reach = pts.map((pt) => s.len[s.pts.findIndex((q) => q.x === pt.x && q.y === pt.y)] ?? 0);
  const vehicle = scene.visual.vehicle ?? "navigation";

  return (
    <>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        <path d={d} fill="none" stroke={colors.text} strokeOpacity={0.28} strokeWidth={5} strokeDasharray="2 16" strokeLinecap="round" />
        <path d={d} fill="none" stroke={colors.accent} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${s.total * 1.02} ${s.total * 2}`} strokeDashoffset={s.total * 1.02 * (1 - p)} />
      </svg>

      {stops.map((st, i) => {
        const pt = pts[i];
        const arrivedAt = i === 0 ? 0 : (reach[i] / s.total) * (travelEnd - 0.3 * fps) + 0.3 * fps;
        // Pins pop slightly before the vehicle arrives so it lands on them.
        const pop = spring({ frame: frame - (i === 0 ? 0 : arrivedAt - 6), fps, config: { damping: 11, stiffness: 160 } });
        const left = i % 2 === 0;
        const labelW = STAGE.width * 0.56;
        const size = Math.min(50, (labelW * 0.95) / Math.max(textWidth(st.label, 1, "sans800"), 0.01));
        return (
          <div key={i}>
            <div
              style={{
                position: "absolute",
                left: pt.x - PIN / 2,
                top: pt.y - PIN / 2,
                width: PIN,
                height: PIN,
                borderRadius: "50%",
                border: `5px solid ${colors.accent}`,
                background: colors.panel,
                boxShadow: `0 10px 30px rgba(0,0,0,0.45), 0 0 ${24 * pop}px ${colors.accent}55`,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${pop})`,
                boxSizing: "border-box",
              }}
            >
              {st.photo ? <PhotoImg src={st.photo} /> : <SceneIcon name={st.icon ?? "map-pin"} size={PIN * 0.5} color={colors.accent} animate={false} />}
            </div>
            <div
              style={{
                position: "absolute",
                top: pt.y - 50,
                width: labelW,
                left: left ? pt.x + PIN / 2 + 24 : pt.x - PIN / 2 - 24 - labelW,
                textAlign: left ? "left" : "right",
                opacity: interpolate(pop, [0.3, 1], [0, 1], clamp),
                transform: `translateX(${(1 - pop) * (left ? -20 : 20)}px)`,
              }}
            >
              <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: size, lineHeight: 1.1, color: colors.text, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>
                {st.label}
              </div>
              {st.sub ? (
                <div style={{ marginTop: 6, fontFamily: fonts.label, fontWeight: 600, fontSize: 28, color: colors.accent, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
                  {st.sub}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}

      {/* The vehicle, hidden once it has arrived at the last stop */}
      <div
        style={{
          position: "absolute",
          left: here.x - 38,
          top: here.y - 38,
          width: 76,
          height: 76,
          borderRadius: "50%",
          background: colors.accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 30px ${colors.accent}99`,
          opacity: interpolate(p, [0, 0.03, 0.97, 1], [0, 1, 1, 0]),
        }}
      >
        <SceneIcon name={vehicle} size={42} color={colors.bg} animate={false} strokeWidth={2.4} />
      </div>
    </>
  );
};
