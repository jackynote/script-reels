import { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, Loop, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { VIDEO } from "../theme";
import type { BackgroundSpec } from "../types";
import { useStyle } from "./StyleContext";
import { PhotoPlaceholder, usePhotoMissing } from "./Media";

/**
 * Animated background. Code-drawn styles (no third-party clips):
 *  - "network": slowly drifting nodes linked by wires, with data packets running along them
 *  - "grid":    perspective grid drifting toward the viewer
 *  - "logs":    faint log lines scrolling up like a terminal screen
 *  - "aurora":  slow-moving soft color blobs, suited to the lesson section
 *  - "bokeh":   soft out-of-focus lights drifting upward (lanterns, city lights), suited to travel
 *  - "waves":   layered soft waves rolling slowly (sea, horizon), suited to travel
 *  - "plain":   static dark background
 * Or your own video: { "video": "backgrounds/file-name.mp4" } (placed in public/),
 * or a still photo with a slow Ken Burns move: { "image": "...jpg" } (a scene's "photo" becomes this).
 * A scene's B-roll ("broll" in script.json) also goes through here as a video background.
 */
export const Background: React.FC<{
  spec: BackgroundSpec;
  /** Durations (seconds) of the background videos, pre-measured by calculateMetadata, used for looping. */
  videoDurations?: Record<string, number>;
}> = ({ spec, videoDurations }) => {
  const { colors: COLORS } = useStyle();
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
      {typeof spec === "object" && "image" in spec ? (
        <ImageBg
          src={spec.image}
          dim={spec.dim ?? 0.5}
          blur={spec.blur ?? 0}
          zoom={spec.zoom ?? "in"}
          focus={spec.focus ?? 0.5}
        />
      ) : typeof spec === "object" ? (
        <VideoBg
          src={spec.video}
          seconds={videoDurations?.[spec.video]}
          dim={spec.dim ?? 0.55}
          blur={spec.blur ?? 3}
          from={spec.from ?? 0}
        />
      ) : spec === "network" ? (
        <NetworkBg />
      ) : spec === "grid" ? (
        <GridBg />
      ) : spec === "logs" ? (
        <LogsBg />
      ) : spec === "aurora" ? (
        <AuroraBg />
      ) : spec === "bokeh" ? (
        <BokehBg />
      ) : spec === "waves" ? (
        <WavesBg />
      ) : null}
      {/* Vignette so the centered text always stands out */}
      <AbsoluteFill
        style={{ background: "radial-gradient(ellipse at 45% 42%, transparent 35%, rgba(0,0,0,0.6) 100%)" }}
      />
    </AbsoluteFill>
  );
};

/** Fade-in frames when switching to a video background (avoids hard cuts between b-roll clips). */
const VIDEO_FADE_FRAMES = 8;

/**
 * Looping background video, muted, blurred and dimmed so it doesn't compete with the content.
 * Clips shorter than the segment loop; longer ones are cut when the segment ends (outer Sequence).
 * `from` (seconds) skips the start of the clip; each loop also restarts from there.
 */
const VideoBg: React.FC<{ src: string; seconds?: number; dim: number; blur: number; from: number }> = ({
  src,
  seconds,
  dim,
  blur,
  from,
}) => {
  const { colors } = useStyle();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const trimBefore = Math.max(0, Math.round(from * fps));
  const video = (
    <OffthreadVideo
      src={staticFile(src)}
      muted
      trimBefore={trimBefore || undefined}
      style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${blur}px) saturate(0.6)` }}
    />
  );
  const loopFrames = seconds ? Math.max(1, Math.floor(seconds * fps) - trimBefore) : durationInFrames;
  const opacity = interpolate(frame, [0, VIDEO_FADE_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity }}>
      {loopFrames < durationInFrames ? <Loop durationInFrames={loopFrames}>{video}</Loop> : video}
      <AbsoluteFill style={{ backgroundColor: `rgba(${colors.shade}, ${dim})` }} />
    </AbsoluteFill>
  );
};

/** How much a photo grows (or shrinks) over its segment: 1 → 1 + KEN_BURNS. */
const KEN_BURNS = 0.12;

/**
 * Still photo covering the frame, with a slow zoom and drift over the whole segment (outer Sequence),
 * dimmed so text on top stays readable. `focus` picks which part of a wide photo the tall frame shows.
 */
const ImageBg: React.FC<{ src: string; dim: number; blur: number; zoom: "in" | "out" | "none"; focus: number }> = ({
  src,
  dim,
  blur,
  zoom,
  focus,
}) => {
  const { colors } = useStyle();
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = durationInFrames > 1 ? frame / (durationInFrames - 1) : 0;
  const scale = zoom === "in" ? 1 + KEN_BURNS * p : zoom === "out" ? 1 + KEN_BURNS * (1 - p) : 1;
  // Drift sideways a little toward the center as it zooms, so the move feels like a camera pan.
  const drift = zoom === "none" ? 0 : (0.5 - focus) * 40 * p;
  const opacity = interpolate(frame, [0, VIDEO_FADE_FRAMES], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const missing = usePhotoMissing(src);
  return (
    <AbsoluteFill style={{ opacity, overflow: "hidden" }}>
      {missing ? <PhotoPlaceholder iconSize={160} /> : <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${focus * 100}% 50%`,
          transform: `translateX(${drift}px) scale(${scale})`,
          transformOrigin: `${focus * 100}% 50%`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      />}
      <AbsoluteFill style={{ backgroundColor: `rgba(${colors.shade}, ${dim})` }} />
    </AbsoluteFill>
  );
};

const NODE_COUNT = 34;

const NetworkBg: React.FC = () => {
  const { colors: COLORS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const seeds = useMemo(
    () =>
      Array.from({ length: NODE_COUNT }, (_, i) => ({
        x: random(`x${i}`) * VIDEO.width,
        y: random(`y${i}`) * VIDEO.height,
        ax: 20 + random(`ax${i}`) * 50,
        ay: 20 + random(`ay${i}`) * 50,
        sp: 0.15 + random(`s${i}`) * 0.3,
        ph: random(`p${i}`) * Math.PI * 2,
      })),
    [],
  );
  const nodes = seeds.map((s) => ({
    x: s.x + Math.sin(t * s.sp + s.ph) * s.ax,
    y: s.y + Math.cos(t * s.sp * 0.8 + s.ph) * s.ay,
  }));
  const edges: [number, number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < 300) edges.push([i, j, d]);
    }
  }
  return (
    <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
      {edges.map(([i, j, d], k) => {
        const o = 0.35 * (1 - d / 300);
        const p = (t * 0.35 + random(`e${i}-${j}`)) % 1;
        const showPacket = random(`pk${i}-${j}`) < 0.35;
        return (
          <g key={k}>
            <line x1={nodes[i].x} y1={nodes[i].y} x2={nodes[j].x} y2={nodes[j].y} stroke={COLORS.accent} strokeOpacity={o} strokeWidth={2} />
            {showPacket ? (
              <circle
                cx={nodes[i].x + (nodes[j].x - nodes[i].x) * p}
                cy={nodes[i].y + (nodes[j].y - nodes[i].y) * p}
                r={5}
                fill={COLORS.accent}
                opacity={0.8}
              />
            ) : null}
          </g>
        );
      })}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={6} fill={COLORS.accent} opacity={0.45} />
      ))}
    </svg>
  );
};

const GridBg: React.FC = () => {
  const { colors: COLORS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const horizon = 760;
  const rows = 16;
  const lines: React.ReactNode[] = [];
  // Horizontal lines: bunching up toward the horizon, drifting toward the viewer.
  for (let i = 0; i < rows; i++) {
    const z = ((i + (t * 0.6) % 1) / rows);
    const y = horizon + Math.pow(z, 2.2) * (VIDEO.height - horizon + 400);
    lines.push(<line key={`h${i}`} x1={0} x2={VIDEO.width} y1={y} y2={y} stroke={COLORS.accent} strokeOpacity={0.08 + 0.32 * z} strokeWidth={2} />);
  }
  // Vertical lines converging on a point at the center of the horizon.
  for (let i = -12; i <= 12; i++) {
    const xb = VIDEO.width / 2 + i * 220;
    lines.push(<line key={`v${i}`} x1={VIDEO.width / 2 + i * 8} y1={horizon} x2={xb} y2={VIDEO.height + 400} stroke={COLORS.accent} strokeOpacity={0.2} strokeWidth={2} />);
  }
  // Mirrored ceiling grid above, fainter.
  return (
    <AbsoluteFill>
      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
        {lines}
        <g transform={`translate(0 ${horizon * 2}) scale(1 -1)`} opacity={0.45}>
          {lines}
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: horizon - 160,
          height: 320,
          background: `radial-gradient(ellipse at 50% 50%, ${COLORS.accent}22, transparent 70%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Generic log templates, with no commands or exploit code. */
const LOG_TEMPLATES = [
  "GET /api/orders 200 {n}ms",
  "POST /v1/payments 201 {n}ms",
  "INFO  router: batch {h} dispatched",
  "INFO  healthcheck ok node-{d}",
  "WARN  queue depth {n}",
  "DEBUG cache hit key={h}",
  "INFO  deploy v2.{d}.{n} rolled",
  "GET /status 200 {d}ms",
  "INFO  replica-{d} in sync lag={d}ms",
  "TRACE span {h} closed",
];

const LogsBg: React.FC = () => {
  const { colors: COLORS, fonts: FONTS } = useStyle();
  const frame = useCurrentFrame();
  const lineH = 40;
  const total = Math.ceil(VIDEO.height / lineH) + 2;
  const scroll = frame * 1.6;
  const first = Math.floor(scroll / lineH);
  const fill = (tpl: string, k: number) =>
    tpl
      .replace(/\{n\}/g, () => String(Math.floor(random(`n${k}`) * 900) + 3))
      .replace(/\{d\}/g, () => String(Math.floor(random(`d${k}`) * 9) + 1))
      .replace(/\{h\}/g, () => Math.floor(random(`h${k}`) * 0xffffff).toString(16).padStart(6, "0"));
  return (
    <AbsoluteFill style={{ fontFamily: FONTS.label, fontSize: 26, color: COLORS.accent }}>
      {Array.from({ length: total }, (_, r) => {
        const k = first + r;
        const y = r * lineH - (scroll % lineH);
        const tpl = LOG_TEMPLATES[Math.floor(random(`t${k}`) * LOG_TEMPLATES.length)];
        const ts = `${String(9 + Math.floor(k / 3600) % 10).padStart(2, "0")}:${String(Math.floor(k / 60) % 60).padStart(2, "0")}:${String(k % 60).padStart(2, "0")}`;
        return (
          <div key={k} style={{ position: "absolute", left: 40, top: y, opacity: 0.07 + random(`o${k}`) * 0.08, whiteSpace: "nowrap" }}>
            {ts} {fill(tpl, k)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const AuroraBg: React.FC = () => {
  const { colors: COLORS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const blobs = [
    { x: 300, y: 500, r: 520, c: COLORS.accent, sp: 0.12 },
    { x: 800, y: 1100, r: 600, c: COLORS.accent2, sp: 0.09 },
    { x: 400, y: 1500, r: 480, c: COLORS.accent, sp: 0.15 },
  ];
  return (
    <AbsoluteFill style={{ filter: "blur(90px)", opacity: 0.22 }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x + Math.sin(t * b.sp * 2 + i) * 160 - b.r / 2,
            top: b.y + Math.cos(t * b.sp * 2 + i * 2) * 200 - b.r / 2,
            width: b.r,
            height: b.r,
            borderRadius: b.r,
            background: b.c,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const BOKEH_COUNT = 26;

/** Soft blurred lights of mixed size drifting slowly upward and twinkling, in the two accent colors. */
const BokehBg: React.FC = () => {
  const { colors } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const lights = useMemo(
    () =>
      Array.from({ length: BOKEH_COUNT }, (_, i) => ({
        x: random(`bx${i}`) * VIDEO.width,
        y: random(`by${i}`) * (VIDEO.height + 400),
        r: 40 + random(`br${i}`) * 130,
        sp: 12 + random(`bs${i}`) * 30,
        ph: random(`bp${i}`) * Math.PI * 2,
        warm: random(`bc${i}`) < 0.7,
      })),
    [],
  );
  const span = VIDEO.height + 400;
  return (
    <AbsoluteFill>
      {/* Warm glow rising from the bottom, like a dusk sky */}
      <AbsoluteFill style={{ background: `linear-gradient(180deg, transparent 40%, ${colors.accent2}22 100%)` }} />
      {lights.map((l, i) => {
        const y = ((((l.y - t * l.sp) % span) + span) % span) - 200;
        const x = l.x + Math.sin(t * 0.3 + l.ph) * 30;
        const twinkle = 0.55 + 0.45 * Math.sin(t * 0.8 + l.ph);
        const c = l.warm ? colors.accent : colors.accent2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - l.r,
              top: y - l.r,
              width: l.r * 2,
              height: l.r * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${c}55 0%, ${c}22 55%, transparent 72%)`,
              filter: `blur(${l.r > 120 ? 10 : 4}px)`,
              opacity: twinkle * (l.r > 120 ? 0.5 : 0.8),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Layered translucent waves rolling slowly across the lower half of the frame. */
const WavesBg: React.FC = () => {
  const { colors } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const layers = [
    { base: 1050, amp: 38, len: 900, sp: 0.25, c: colors.accent2, o: 0.1 },
    { base: 1250, amp: 46, len: 760, sp: -0.32, c: colors.accent, o: 0.1 },
    { base: 1450, amp: 52, len: 640, sp: 0.4, c: colors.accent2, o: 0.12 },
    { base: 1650, amp: 58, len: 560, sp: -0.48, c: colors.accent, o: 0.14 },
  ];
  const step = 30;
  return (
    <AbsoluteFill>
      {/* Sun low on the horizon */}
      <div
        style={{
          position: "absolute",
          left: VIDEO.width / 2 - 360,
          top: 560,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${colors.accent}33 0%, ${colors.accent}11 45%, transparent 70%)`,
        }}
      />
      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute" }}>
        {layers.map((l, i) => {
          let d = `M 0 ${VIDEO.height}`;
          for (let x = 0; x <= VIDEO.width + step; x += step) {
            const y = l.base + Math.sin((x / l.len) * Math.PI * 2 + t * l.sp * Math.PI) * l.amp;
            d += ` L ${x} ${y.toFixed(1)}`;
          }
          d += ` L ${VIDEO.width + step} ${VIDEO.height} Z`;
          return <path key={i} d={d} fill={l.c} fillOpacity={l.o} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Slowly pulsing red vignette while the scene shows an error (red is reserved for errors). */
export const AlarmVignette: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI * 1.2);
  return (
    <AbsoluteFill
      style={{
        boxShadow: `inset 0 0 ${180 + 80 * pulse}px rgba(255, 77, 79, ${0.18 + 0.12 * pulse})`,
      }}
    />
  );
};
