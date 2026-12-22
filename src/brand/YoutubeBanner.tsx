import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../theme";
import { BrandBackdrop, heartbeatPath } from "./BrandBase";

/**
 * YouTube channel banner 2560×1440. TV shows the whole image, desktop only a horizontal strip,
 * phones only the center: the area visible everywhere is roughly 1546×423 at the center.
 */
export const YT_BANNER = { width: 2560, height: 1440 } as const;
export const YT_SAFE = { x: 507, y: 508, width: 1546, height: 423 } as const;

export type YoutubeBannerProps = { showSafeArea?: boolean };

const LOGS = [
  "03:14:07  deploy  v4.2.1 → prod  rollout 8/8",
  "03:14:09  health  p99 latency 182ms  ok",
  "03:14:11  ERROR   upstream timeout (pool exhausted)",
  "03:14:12  alert   error rate 41% > SLO",
  "03:16:40  action  rollback started",
  "03:21:02  health  error rate 0.2%  recovered",
  "03:40:00  note    postmortem: blameless, root cause TBD",
];

export const YoutubeBanner: React.FC<YoutubeBannerProps> = ({ showSafeArea }) => {
  const hb = heartbeatPath(YT_SAFE.x - 300, YT_SAFE.x + YT_SAFE.width + 300, 885, 50);
  const column = (left: number) => (
    <div
      style={{
        position: "absolute",
        left,
        top: 60,
        fontFamily: FONTS.mono,
        fontSize: 30,
        lineHeight: "52px",
        color: COLORS.muted,
        opacity: 0.14,
        whiteSpace: "pre",
      }}
    >
      {Array.from({ length: 26 }).map((_, i) => {
        const l = LOGS[(i + left) % LOGS.length];
        return (
          <div key={i} style={{ color: l.includes("ERROR") || l.includes("alert") ? COLORS.error : undefined }}>
            {l}
          </div>
        );
      })}
    </div>
  );
  return (
    <AbsoluteFill style={{ fontFamily: FONTS.sans }}>
      <BrandBackdrop grid={64} glow="50% 50%" />
      {/* faint logs on both sides, only clearly visible on TV */}
      <AbsoluteFill
        style={{
          maskImage: "linear-gradient(90deg, black 0%, transparent 30%, transparent 70%, black 100%)",
          WebkitMaskImage: "linear-gradient(90deg, black 0%, transparent 30%, transparent 70%, black 100%)",
        }}
      >
        {column(60)}
        {column(1700)}
      </AbsoluteFill>

      <div style={{ position: "absolute", left: YT_SAFE.x, top: YT_SAFE.y + 18, width: YT_SAFE.width, textAlign: "center" }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 34, fontWeight: 700, letterSpacing: 5, color: COLORS.accent }}>
          {"> BLACK BOX IT"}
          <span style={{ color: COLORS.muted, fontWeight: 500 }}>{"  // postmortem log"}</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 92, fontWeight: 800, lineHeight: 1.12, color: COLORS.text, letterSpacing: -1, whiteSpace: "nowrap" }}>
          Every incident leaves a <span style={{ color: COLORS.accent }}>trace.</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 38, fontWeight: 500, color: COLORS.muted }}>
          System outages · Bank hacks · 60 seconds, one lesson for devs
        </div>
      </div>

      <svg width={YT_BANNER.width} height={YT_BANNER.height} style={{ position: "absolute" }}>
        <defs>
          <filter id="yglow" filterUnits="userSpaceOnUse" x="0" y="0" width="2560" height="1440">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={hb.before} stroke={COLORS.accent} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d={hb.spike} stroke={COLORS.error} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#yglow)" />
        <path d={hb.after} stroke={COLORS.accent} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
        {showSafeArea ? <rect {...YT_SAFE} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="14 10" /> : null}
      </svg>
    </AbsoluteFill>
  );
};
