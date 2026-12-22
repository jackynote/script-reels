import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { useStyle } from "../components/StyleContext";
import { STAGE } from "../theme";
import type { QuizScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BLANK = /_{2,}/;
const LETTERS = "ABCD";

/**
 * Fill-in-the-blank quiz. Question scene: the options pop in and a countdown ring runs for the rest of
 * the scene. Answer scene (`reveal`): the right option lights up with a tick, the others fade and get
 * crossed out, the answer drops into the blank and the explanation appears below.
 */
export const Quiz: React.FC<{ scene: QuizScene; durationInFrames: number; continued: boolean }> = ({ scene, durationInFrames, continued }) => {
  const { colors, fonts, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { question, answer, reveal, explain } = scene.visual;
  const options = scene.visual.options.slice(0, 4);
  const cardIn = continued ? 1 : spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const shown = reveal ? spring({ frame: frame - 0.3 * fps, fps, config: { damping: 10, stiffness: 160 } }) : 0;
  const explainIn = reveal ? interpolate(frame, [0.9 * fps, 1.3 * fps], [0, 1], clamp) : 0;
  const countdown = reveal ? 0 : interpolate(frame, [0.8 * fps, durationInFrames - 0.2 * fps], [1, 0], clamp);
  const [before, after] = BLANK.test(question) ? question.split(BLANK) : [question, ""];
  const twoCols = options.length > 2;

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
        gap: 44,
      }}
    >
      <div
        style={{
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 40}px)`,
          padding: "44px 48px",
          borderRadius: radius,
          background: colors.panel,
          border: `3px solid ${colors.panelBorder}`,
          fontFamily: fonts.sans,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.35,
          color: colors.text,
        }}
      >
        {before}
        {BLANK.test(question) ? (
          <span
            style={{
              display: "inline-block",
              minWidth: 190,
              margin: "0 8px",
              padding: "0 14px",
              borderBottom: `6px solid ${colors.accent}`,
              textAlign: "center",
              color: colors.accent,
              fontWeight: 800,
            }}
          >
            <span style={{ display: "inline-block", opacity: shown, transform: `translateY(${(1 - shown) * -40}px)` }}>
              {reveal ? options[answer] : "\u00a0"}
            </span>
          </span>
        ) : null}
        {after}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: twoCols ? "1fr 1fr" : `repeat(${options.length}, 1fr)`, gap: 30 }}>
        {options.map((opt, i) => {
          const pop = continued ? 1 : spring({ frame: frame - (0.4 + i * 0.15) * fps, fps, config: { damping: 12, stiffness: 150 } });
          const right = i === answer;
          const good = reveal && right ? shown : 0;
          const bad = reveal && !right ? shown : 0;
          return (
            <div
              key={i}
              style={{
                opacity: pop * (1 - 0.55 * bad),
                transform: `scale(${(0.8 + 0.2 * pop) * (1 + 0.06 * good)})`,
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "30px 34px",
                borderRadius: radius,
                background: good > 0.5 ? colors.accentSoft : colors.panel,
                border: `4px solid ${good > 0.5 ? colors.accent : colors.panelBorder}`,
                boxShadow: good > 0.5 ? `0 0 50px ${colors.accent}44` : undefined,
              }}
            >
              <div
                style={{
                  flex: "0 0 auto",
                  width: 76,
                  height: 76,
                  borderRadius: 38,
                  background: good > 0.5 ? colors.accent : colors.accentSoft,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: fonts.label,
                  fontWeight: 800,
                  fontSize: 40,
                  color: good > 0.5 ? colors.bg : colors.accent,
                }}
              >
                {good > 0.5 ? <SceneIcon name="check" size={46} color={colors.bg} animate={false} /> : LETTERS[i]}
              </div>
              <div
                style={{
                  fontFamily: fonts.sans,
                  fontWeight: 800,
                  fontSize: 58,
                  color: colors.text,
                  textDecoration: bad > 0.5 ? "line-through" : undefined,
                  textDecorationColor: colors.error,
                  textDecorationThickness: 6,
                }}
              >
                {opt}
              </div>
            </div>
          );
        })}
      </div>

      {!reveal ? (
        <div style={{ display: "flex", justifyContent: "center", opacity: interpolate(frame, [0.6 * fps, 0.9 * fps], [0, 1], clamp) }}>
          <svg width={130} height={130} viewBox="0 0 130 130">
            <circle cx={65} cy={65} r={54} fill="none" stroke={colors.panelBorder} strokeWidth={10} />
            <circle
              cx={65}
              cy={65}
              r={54}
              fill="none"
              stroke={colors.accent}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 54}
              strokeDashoffset={2 * Math.PI * 54 * (1 - countdown)}
              transform="rotate(-90 65 65)"
            />
            <text x={65} y={80} textAnchor="middle" fontFamily={fonts.label} fontWeight={800} fontSize={44} fill={colors.text}>
              ?
            </text>
          </svg>
        </div>
      ) : explain ? (
        <div
          style={{
            opacity: explainIn,
            transform: `translateY(${(1 - explainIn) * 20}px)`,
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
          <span>{explain}</span>
        </div>
      ) : null}
    </div>
  );
};
