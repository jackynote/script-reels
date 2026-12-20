import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../theme";
import { BrandBackdrop, heartbeatPath } from "./BrandBase";

/**
 * Fanpage cover photo 1640×856 (double the 820×428 size Facebook recommends).
 * Desktop shows 820×312: top/bottom cropped, only roughly y 116–740 is visible.
 * Mobile shows 640×360: sides cropped, only roughly x 59–1581 is visible.
 * The avatar covers the bottom-left corner, so content sits centered, offset right, inside the SAFE area.
 */
export const COVER = { width: 1640, height: 856 } as const;
export const COVER_SAFE = { x: 140, y: 150, width: 1360, height: 540 } as const;

export type CoverProps = { showSafeArea?: boolean };

const LOGS = [
  "03:14:07  deploy  v4.2.1 → prod  rollout 8/8",
  "03:14:09  health  p99 latency 182ms  ok",
  "03:14:11  ERROR   upstream timeout (pool exhausted)",
  "03:14:12  alert   error rate 41% > SLO",
  "03:16:40  action  rollback started",
  "03:21:02  health  error rate 0.2%  recovered",
  "03:40:00  note    postmortem: blameless, root cause TBD",
];

export const Cover: React.FC<CoverProps> = ({ showSafeArea }) => {
  const hb = heartbeatPath(COVER_SAFE.x + 20, COVER_SAFE.x + COVER_SAFE.width - 20, 640, 55);
  return (
    <AbsoluteFill style={{ fontFamily: FONTS.sans }}>
      <BrandBackdrop grid={48} glow="62% 40%" />

      {/* faint terminal log in the background, like a black box recording */}
      <div
        style={{
          position: "absolute",
          left: 90,
          top: 70,
          fontFamily: FONTS.mono,
          fontSize: 26,
          lineHeight: "44px",
          color: COLORS.muted,
          opacity: 0.16,
          whiteSpace: "pre",
          maskImage: "linear-gradient(90deg, black 0%, black 30%, transparent 75%)",
          WebkitMaskImage: "linear-gradient(90deg, black 0%, black 30%, transparent 75%)",
        }}
      >
        {[...LOGS, ...LOGS.slice(0, 10)].map((l, i) => (
          <div key={i} style={{ color: l.includes("ERROR") || l.includes("alert") ? COLORS.error : undefined }}>
            {l}
          </div>
        ))}
      </div>

      {/* main text block */}
      <div style={{ position: "absolute", left: 330, top: 225, width: 1170 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 30, fontWeight: 700, letterSpacing: 4, color: COLORS.accent }}>
          {"> BLACK BOX IT"}
          <span style={{ color: COLORS.muted, fontWeight: 500 }}>{"  // postmortem log"}</span>
        </div>
        <div style={{ marginTop: 22, fontSize: 76, fontWeight: 800, whiteSpace: "nowrap", lineHeight: 1.12, color: COLORS.text, letterSpacing: -1 }}>
          Every incident leaves a <span style={{ color: COLORS.accent }}>trace.</span>
        </div>
        <div style={{ marginTop: 26, fontSize: 32, fontWeight: 500, color: COLORS.muted }}>
          System outages · Bank hacks · 60 seconds, one lesson for devs
        </div>
      </div>

      {/* heartbeat timeline: flat, one red incident spike, then recovery */}
      <svg width={COVER.width} height={COVER.height} style={{ position: "absolute" }}>
        <defs>
          <filter id="cglow" filterUnits="userSpaceOnUse" x="0" y="0" width="1640" height="856">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d={hb.before} stroke={COLORS.accent} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d={hb.spike} stroke={COLORS.error} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#cglow)" />
        <path d={hb.after} stroke={COLORS.accent} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
        {Array.from({ length: 12 }).map((_, i) => {
          const x = COVER_SAFE.x + 20 + (i * (COVER_SAFE.width - 40)) / 11;
          return <line key={i} x1={x} x2={x} y1={668} y2={682} stroke={COLORS.panelBorder} strokeWidth={3} />;
        })}
        {showSafeArea ? (
          <>
            <rect x={0} y={116} width={1640} height={624} fill="none" stroke="#FFD400" strokeWidth={3} strokeDasharray="12 8" />
            <rect x={59} y={0} width={1522} height={856} fill="none" stroke="#00B7FF" strokeWidth={3} strokeDasharray="12 8" />
            <rect {...COVER_SAFE} fill="none" stroke="#FFFFFF" strokeWidth={2} />
          </>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
