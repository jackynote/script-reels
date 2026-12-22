import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { formatCompact, formatFull } from "../lib/format";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { HookScene } from "../types";
import { useStyle } from "../components/StyleContext";

/** 3-second hook: a number rapidly counts up to its final value, or a short headline pops in word by word. */
export const Hook: React.FC<{ scene: HookScene }> = ({ scene }) =>
  scene.visual.counter ? <CounterHook scene={scene} counter={scene.visual.counter} /> : <HeadlineHook scene={scene} />;

const CounterHook: React.FC<{ scene: HookScene; counter: NonNullable<HookScene["visual"]["counter"]> }> = ({ scene, counter }) => {
  const { colors: COLORS, fonts: FONTS, terminal } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { subline, icon } = scene.visual;
  const from = counter.from ?? 0;

  const progress = interpolate(frame, [0, 1.6 * fps], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const value = from + (counter.to - from) * progress;
  const fmt = counter.format === "full" ? formatFull : formatCompact;
  const label = `${counter.prefix ?? ""}${fmt(value)}${counter.suffix ?? ""}`;
  // Width is fixed from the final value so the text doesn't jump while counting.
  const finalLabel = `${counter.prefix ?? ""}${fmt(counter.to)}${counter.suffix ?? ""}`;
  // Monospace: 0.6 em per character; proportional sans: measured glyph widths (+5% margin).
  const em = terminal ? finalLabel.length * 0.62 : textWidth(finalLabel, 1, "sans800") * 1.05;
  const fontSize = Math.min(190, STAGE.width / em);
  const color = counter.tone === "error" ? COLORS.error : COLORS.accent;

  const pop = spring({ frame: frame - 1.6 * fps, fps, config: { damping: 8, stiffness: 180 } });
  const scale = 1 + 0.06 * pop * (1 - Math.min(1, (frame - 1.6 * fps) / fps));
  const subIn = interpolate(frame, [0.8 * fps, 1.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        alignItems: "center",
        justifyContent: "center",
        gap: 30,
      }}
    >
      {icon ? <SceneIcon name={icon} size={170} color={color} strokeWidth={1.75} glow /> : null}
      <div
        style={{
          fontFamily: FONTS.label,
          fontWeight: terminal ? 700 : 800,
          fontSize,
          color,
          textShadow: `0 0 40px ${color}55`,
          transform: `scale(${scale})`,
          whiteSpace: "nowrap",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {label}
      </div>
      {subline ? (
        <div
          style={{
            opacity: subIn,
            fontFamily: FONTS.sans,
            fontWeight: 700,
            fontSize: 56,
            color: COLORS.text,
            textAlign: "center",
          }}
        >
          {subline}
        </div>
      ) : null}
    </div>
  );
};

/** Headline sizes: one line if it fits at HEADLINE_MIN or more, otherwise two lines. */
const HEADLINE_MAX = 170;
const HEADLINE_MIN = 110;

/** The headline split into words, each marked if it belongs to the highlighted phrase. */
const headlineWords = (headline: string, highlight?: string) => {
  const words = headline.split(/\s+/).filter(Boolean);
  const hl = highlight?.toLowerCase().split(/\s+/).filter(Boolean) ?? [];
  const marked = words.map(() => false);
  if (hl.length) {
    const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");
    for (let i = 0; i + hl.length <= words.length; i++) {
      if (hl.every((h, k) => norm(words[i + k]) === norm(h))) {
        for (let k = 0; k < hl.length; k++) marked[i + k] = true;
        break;
      }
    }
  }
  return words.map((text, i) => ({ text, marked: marked[i] }));
};

const HeadlineHook: React.FC<{ scene: HookScene }> = ({ scene }) => {
  const { colors, fonts } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { headline = "", highlight, subline, icon } = scene.visual;
  const words = headlineWords(headline, highlight);
  const em = textWidth(headline, 1, "sans800") * 1.08;
  const oneLine = STAGE.width / Math.max(em, 0.1);
  const fontSize = oneLine >= HEADLINE_MIN ? Math.min(HEADLINE_MAX, oneLine) : Math.min(HEADLINE_MIN + 20, (STAGE.width * 1.9) / Math.max(em, 0.1));
  const iconIn = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const per = Math.min(0.18 * fps, (1.0 * fps) / Math.max(words.length, 1));
  const subIn = interpolate(frame, [(words.length * per) + 0.2 * fps, (words.length * per) + 0.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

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
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
      }}
    >
      {icon ? (
        <div style={{ transform: `scale(${iconIn})` }}>
          <SceneIcon name={icon} size={150} color={colors.accent} strokeWidth={1.75} glow />
        </div>
      ) : null}
      <div
        style={{
          fontFamily: fonts.sans,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.08,
          textAlign: "center",
          color: colors.text,
        }}
      >
        {words.map((w, i) => {
          const pop = spring({ frame: frame - i * per, fps, config: { damping: 11, stiffness: 170 } });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity: Math.min(1, pop * 1.5),
                transform: `translateY(${(1 - pop) * 40}px) scale(${0.85 + 0.15 * pop})`,
                color: w.marked ? colors.accent : colors.text,
                textShadow: w.marked ? `0 0 40px ${colors.accent}55` : undefined,
                marginRight: i < words.length - 1 ? "0.25em" : 0,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
      {subline ? (
        <div style={{ opacity: subIn, fontFamily: fonts.sans, fontWeight: 700, fontSize: 52, color: colors.muted, textAlign: "center" }}>
          {subline}
        </div>
      ) : null}
    </div>
  );
};
