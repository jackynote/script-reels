import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { useStyle } from "../components/StyleContext";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { ListScene } from "../types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const MAX_ITEMS = 4;
const BADGE = 92;
const PAD_X = 40;
const GAP_X = 30;

/**
 * Cards stacked top to bottom. `reveal` shows only the first n (the hidden ones keep their place, so the
 * list doesn't jump as it grows), `active` lights one up. When it continues the previous list scene,
 * only the newly revealed cards animate in and the light moves over from the previous active card.
 */
export const List: React.FC<{ scene: ListScene; continued: boolean; prevReveal: number; prevActive: number | null }> = ({
  scene,
  continued,
  prevReveal,
  prevActive,
}) => {
  const { colors, fonts, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items = scene.visual.items.slice(0, MAX_ITEMS);
  const visible = Math.min(items.length, scene.visual.reveal ?? items.length);
  const active = scene.visual.active;
  const first = continued ? Math.min(prevReveal, visible) : 0;
  const move = interpolate(frame, [0, 10], [0, 1], clamp);

  // One label size for every card: the largest that fits the longest label on one line.
  const textW = STAGE.width - 2 * PAD_X - BADGE - GAP_X;
  const labelSize = Math.max(40, Math.min(58, ...items.map((it) => textW / (textWidth(it.label, 1, "sans800") * 1.04))));
  const subSize = Math.round(labelSize * 0.72);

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
        gap: 34,
      }}
    >
      {items.map((it, i) => {
        const shown = i < visible;
        const delay = (i - first) * 0.25 * fps;
        const enter = !shown ? 0 : i < first ? 1 : spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 140 } });
        // How lit this card is: fades from the previous active card to the new one.
        const was = continued && prevActive === i ? 1 : 0;
        const is = active === i ? 1 : 0;
        const lit = continued ? was + (is - was) * move : is * enter;
        const dim = active === undefined ? 1 : 0.55 + 0.45 * lit;
        return (
          <div
            key={i}
            style={{
              opacity: enter * dim,
              transform: `translateY(${(1 - enter) * 50}px) scale(${1 + 0.03 * lit})`,
              display: "flex",
              alignItems: "center",
              gap: GAP_X,
              padding: `34px ${PAD_X}px`,
              borderRadius: radius,
              background: lit > 0.5 ? colors.accentSoft : colors.panel,
              border: `4px solid ${lit > 0.5 ? colors.accent : colors.panelBorder}`,
              boxShadow: lit > 0.5 ? `0 0 50px ${colors.accent}33` : undefined,
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                width: BADGE,
                height: BADGE,
                borderRadius: BADGE / 2,
                background: lit > 0.5 ? colors.accent : colors.accentSoft,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.label,
                fontWeight: 800,
                fontSize: 48,
                color: lit > 0.5 ? colors.bg : colors.accent,
              }}
            >
              {it.icon ? <SceneIcon name={it.icon} size={52} color={lit > 0.5 ? colors.bg : colors.accent} animate={false} /> : i + 1}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
              <div style={{ fontFamily: fonts.sans, fontWeight: 800, fontSize: labelSize, lineHeight: 1.15, color: colors.text }}>{it.label}</div>
              {it.sub ? (
                <div style={{ fontFamily: fonts.sans, fontWeight: 600, fontSize: subSize, lineHeight: 1.2, color: colors.muted }}>{it.sub}</div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
