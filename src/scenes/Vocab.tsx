import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { useStyle } from "../components/StyleContext";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { VocabScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The example sentence with the word (case-insensitive) drawn in the accent color. */
const Highlighted: React.FC<{ text: string; word: string; color: string }> = ({ text, word, color }) => {
  const i = text.toLowerCase().indexOf(word.toLowerCase());
  if (i < 0 || !word) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span style={{ color, fontWeight: 800 }}>{text.slice(i, i + word.length)}</span>
      {text.slice(i + word.length)}
    </>
  );
};

/**
 * Dictionary card: the word large, pronunciation and part of speech, the meaning, then the example
 * (with the word highlighted) and a short note appearing as the narration reaches them.
 */
export const Vocab: React.FC<{ scene: VocabScene; durationInFrames: number }> = ({ scene, durationInFrames }) => {
  const { colors, fonts, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { word, ipa, pos, meaning, example, note } = scene.visual;
  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const at = (f: number, min: number) => interpolate(frame, [Math.max(min * fps, durationInFrames * f), Math.max(min * fps, durationInFrames * f) + 10], [0, 1], clamp);
  const metaIn = at(0, 0.3);
  const meaningIn = at(0.12, 0.6);
  const exampleIn = at(0.4, 1.2);
  const noteIn = at(0.65, 1.8);
  const innerW = STAGE.width - 2 * 56;
  const wordSize = Math.min(120, innerW / (textWidth(word, 1, "sans800") * 1.05));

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
        gap: 30,
      }}
    >
      <div
        style={{
          opacity: cardIn,
          transform: `translateY(${(1 - cardIn) * 50}px)`,
          padding: "48px 56px",
          borderRadius: radius,
          background: colors.panel,
          border: `3px solid ${colors.panelBorder}`,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: wordSize, lineHeight: 1.05, color: colors.accent }}>{word}</div>
        {ipa || pos ? (
          <div style={{ opacity: metaIn, display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
            {ipa ? <span style={{ fontFamily: fonts.label, fontWeight: 600, fontSize: 42, color: colors.muted }}>{ipa}</span> : null}
            {pos ? (
              <span
                style={{
                  padding: "6px 22px",
                  borderRadius: 999,
                  border: `2px solid ${colors.accent}`,
                  background: colors.accentSoft,
                  fontFamily: fonts.label,
                  fontWeight: 800,
                  fontSize: 30,
                  letterSpacing: 2,
                  color: colors.accent,
                }}
              >
                {pos.toUpperCase()}
              </span>
            ) : null}
          </div>
        ) : null}
        <div style={{ height: 3, background: colors.panelBorder, opacity: meaningIn }} />
        <div style={{ opacity: meaningIn, fontFamily: fonts.sans, fontWeight: 700, fontSize: 48, lineHeight: 1.25, color: colors.text }}>{meaning}</div>
      </div>
      {example ? (
        <div
          style={{
            opacity: exampleIn,
            transform: `translateX(${(1 - exampleIn) * -40}px)`,
            display: "flex",
            gap: 24,
            padding: "30px 36px",
            borderRadius: radius,
            borderLeft: `10px solid ${colors.accent}`,
            background: colors.accentSoft,
          }}
        >
          <SceneIcon name="message-square" size={50} color={colors.accent} animate={false} />
          <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: 44, lineHeight: 1.3, color: colors.text, fontStyle: "italic" }}>
            <Highlighted text={example} word={word} color={colors.accent} />
          </div>
        </div>
      ) : null}
      {note ? (
        <div
          style={{
            opacity: noteIn,
            display: "flex",
            alignItems: "center",
            gap: 18,
            paddingLeft: 12,
            fontFamily: fonts.sans,
            fontWeight: 700,
            fontSize: 40,
            color: colors.muted,
          }}
        >
          <SceneIcon name="sparkles" size={42} color={colors.accent} animate={false} />
          <span>{note}</span>
        </div>
      ) : null}
    </div>
  );
};
