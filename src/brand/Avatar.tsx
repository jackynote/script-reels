import { AbsoluteFill } from "remotion";
import { COLORS, FONTS } from "../theme";
import { BrandBackdrop, heartbeatPath } from "./BrandBase";

/**
 * Fanpage avatar 1080×1080. Facebook crops it to a circle and shows it very small (~170px),
 * so all key details sit inside a circle of radius ~400px at the center.
 *  - "pulse":  front-facing black box, green heartbeat with one red incident spike
 *  - "led":    black box in perspective with a red LED strip and the letters I-T
 *  - "prompt": terminal window with the letters I-T and a cursor, incident spike below
 */
export type AvatarVariant = "pulse" | "led" | "prompt";
export type AvatarProps = { variant: AvatarVariant };

const STROKE = { strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export const Avatar: React.FC<AvatarProps> = ({ variant }) => (
  <AbsoluteFill>
    <BrandBackdrop grid={60} />
    <svg width={1080} height={1080} viewBox="0 0 1080 1080" style={{ position: "absolute" }}>
      <defs>
        <filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1080">
          <feGaussianBlur stdDeviation="10" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17202B" />
          <stop offset="1" stopColor="#0C1117" />
        </linearGradient>
      </defs>
      {variant === "pulse" ? <Pulse /> : variant === "led" ? <Led /> : <Prompt />}
    </svg>
  </AbsoluteFill>
);

/** Option A: front-facing black box + heartbeat. */
const Pulse: React.FC = () => {
  const hb = heartbeatPath(300, 780, 560, 150);
  return (
    <g>
      <rect x={270} y={300} width={540} height={480} rx={48} fill="url(#face)" stroke={COLORS.panelBorder} strokeWidth={10} />
      {/* four screws, like a flight data recorder */}
      {[
        [318, 348],
        [762, 348],
        [318, 732],
        [762, 732],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={11} fill={COLORS.panelBorder} />
      ))}
      <path d={hb.before} stroke={COLORS.accent} strokeWidth={22} {...STROKE} filter="url(#glow)" />
      <path d={hb.spike} stroke={COLORS.error} strokeWidth={22} {...STROKE} filter="url(#glow)" />
      <path d={hb.after} stroke={COLORS.accent} strokeWidth={22} {...STROKE} filter="url(#glow)" />
    </g>
  );
};

/** Option B: black box in perspective, red LED strip, letters I-T. */
const Led: React.FC = () => (
  <g>
    {/* top face */}
    <path d="M 300 400 L 540 290 L 800 380 L 560 490 Z" fill="#1A2430" stroke={COLORS.panelBorder} strokeWidth={8} strokeLinejoin="round" />
    {/* left face */}
    <path d="M 300 400 L 560 490 L 560 800 L 300 710 Z" fill="url(#face)" stroke={COLORS.panelBorder} strokeWidth={8} strokeLinejoin="round" />
    {/* right face */}
    <path d="M 560 490 L 800 380 L 800 690 L 560 800 Z" fill="#0B1015" stroke={COLORS.panelBorder} strokeWidth={8} strokeLinejoin="round" />
    {/* red LED strip on the left face */}
    <path d="M 340 470 L 520 532" stroke={COLORS.error} strokeWidth={20} {...STROKE} filter="url(#glow)" />
    {/* letters I-T on the left face, skewed to follow the box face */}
    <g transform="matrix(1 0.346 0 1 0 0)">
      <text x={430} y={510} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={800} fontSize={118} fill={COLORS.text}>
        I-T
      </text>
    </g>
    {/* small green pulse on the right face */}
    <path d="M 600 620 L 650 597 L 668 560 L 690 620 L 712 578 L 760 556" stroke={COLORS.accent} strokeWidth={14} {...STROKE} filter="url(#glow)" />
  </g>
);

/** Option C: terminal window, letters I-T, cursor, incident spike. */
const Prompt: React.FC = () => {
  const hb = heartbeatPath(300, 780, 690, 80);
  return (
    <g>
      <rect x={250} y={290} width={580} height={500} rx={40} fill="url(#face)" stroke={COLORS.panelBorder} strokeWidth={10} />
      <path d="M 250 370 L 830 370" stroke={COLORS.panelBorder} strokeWidth={8} />
      <circle cx={300} cy={330} r={14} fill={COLORS.error} filter="url(#glow)" />
      <circle cx={345} cy={330} r={14} fill={COLORS.panelBorder} />
      <circle cx={390} cy={330} r={14} fill={COLORS.panelBorder} />
      <text x={300} y={575} fontFamily={FONTS.mono} fontWeight={800} fontSize={150} fill={COLORS.accent}>
        &gt;
      </text>
      <text x={400} y={575} fontFamily={FONTS.mono} fontWeight={800} fontSize={150} fill={COLORS.text}>
        I-T
      </text>
      <rect x={705} y={465} width={56} height={115} fill={COLORS.accent} />
      <path d={hb.before} stroke={COLORS.accent} strokeWidth={14} {...STROKE} opacity={0.8} />
      <path d={hb.spike} stroke={COLORS.error} strokeWidth={14} {...STROKE} filter="url(#glow)" />
      <path d={hb.after} stroke={COLORS.accent} strokeWidth={14} {...STROKE} opacity={0.8} />
    </g>
  );
};
