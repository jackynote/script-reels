import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneIcon } from "../components/Icon";
import { PhotoImg } from "../components/Media";
import { diagramLayout, gridLayout } from "../layout";
import { BOX_BORDER, BOX_ICON_GAP, BOX_PAD_X, boxTextFit, gridTextFit } from "../lib/textFit";
import { STAGE } from "../theme";
import type { BoxSpec, DiagramScene } from "../types";
import { Timeline } from "./Timeline";
import { useStyle } from "../components/StyleContext";

const labelOf = (b: BoxSpec) => (typeof b === "string" ? b : b.label);
const subOf = (b: BoxSpec) => (typeof b === "string" ? undefined : b.sub);
const iconOf = (b: BoxSpec) => (typeof b === "string" ? undefined : b.icon);
const photoOf = (b: BoxSpec) => (typeof b === "string" ? undefined : b.photo);

/**
 * Diagram of vertically stacked boxes + arrows, with data dots flowing between boxes.
 * `error` turns a box red, `highlight` circles a box (the root cause).
 * `continued` = the previous scene has the same diagram, so the entrance animation isn't replayed.
 */
export const Diagram: React.FC<{
  scene: DiagramScene;
  continued: boolean;
  prevActive: number | null;
  /** The previous scene's error; if it matches, the box starts red and doesn't flash again. */
  prevError: string | null;
}> = ({ scene, continued, prevActive, prevError }) => {
  const { colors: COLORS, fonts: FONTS, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = scene.visual;
  if (v.layout === "grid") return <DiagramGrid scene={scene} continued={continued} prevActive={prevActive} />;
  const boxes = v.boxes.slice(0, 5);
  const n = boxes.length;
  const flow = v.flow ?? true;

  const hasTimeline = !!v.timeline && v.timeline.marks.length > 0;
  const { noteH, arrowH, boxH, y0, boxW, boxX } = diagramLayout(n, hasTimeline, !!v.note);
  const cx = boxX + boxW / 2;
  const boxY = (i: number) => y0 + i * (boxH + arrowH);

  const errorIdx = v.error ? boxes.findIndex((b) => labelOf(b) === v.error) : -1;
  const highlightIdx = v.highlight ? boxes.findIndex((b) => labelOf(b) === v.highlight) : -1;

  const errorCarried = continued && !!v.error && prevError === v.error;
  const errT = errorCarried
    ? 1
    : interpolate(frame, [0.25 * fps, 0.55 * fps], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const shake = errorIdx >= 0 && !errorCarried && frame < 0.9 * fps && frame > 0.25 * fps ? Math.sin(frame * 2.2) * 6 : 0;

  return (
    <>
      {hasTimeline ? (
        <Timeline
          marks={v.timeline!.marks}
          active={v.timeline!.active}
          animate={prevActive !== v.timeline!.active}
        />
      ) : null}

      <svg style={{ position: "absolute", left: 0, top: 0 }} width={1080} height={1920}>
        {boxes.slice(0, -1).map((_, i) => {
          const yA = boxY(i) + boxH;
          const yB = boxY(i + 1);
          // Arrows leaving the error box (or below it) turn red: the bad data propagates downstream.
          const bad = errorIdx >= 0 && i >= errorIdx;
          const color = bad ? interpolateHex(COLORS.panelBorder, COLORS.error, errT) : COLORS.panelBorder;
          const dotColor = bad && errT > 0.5 ? COLORS.error : COLORS.accent;
          const speed = bad ? 1.8 : 1;
          return (
            <g key={i}>
              <line x1={cx} y1={yA + 6} x2={cx} y2={yB - 18} stroke={color} strokeWidth={5} />
              <polygon points={`${cx - 14},${yB - 22} ${cx + 14},${yB - 22} ${cx},${yB - 4}`} fill={color} />
              {flow
                ? [0, 1, 2].map((k) => {
                    const p = (((frame / fps) * 0.9 * speed + k / 3) % 1 + 1) % 1;
                    return (
                      <circle
                        key={k}
                        cx={cx}
                        cy={yA + 8 + p * (yB - yA - 30)}
                        r={7}
                        fill={dotColor}
                        opacity={Math.sin(p * Math.PI)}
                      />
                    );
                  })
                : null}
            </g>
          );
        })}
        {highlightIdx >= 0 ? <Circle cx={cx} cy={boxY(highlightIdx) + boxH / 2} rx={boxW / 2 + 60} ry={boxH / 2 + 46} /> : null}
      </svg>

      {boxes.map((b, i) => {
        const enter = continued ? 1 : spring({ frame: frame - i * 5, fps, config: { damping: 14 } });
        const isErr = i === errorIdx;
        const border = isErr ? interpolateHex(COLORS.panelBorder, COLORS.error, errT) : COLORS.panelBorder;
        const sub = subOf(b);
        const photo = photoOf(b);
        // A photo takes the icon's place (same badge slot, so the text fit is the same).
        const icon = iconOf(b) ?? (photo ? "image" : undefined);
        const errMix = isErr ? errT : 0;
        const iconColor = errMix > 0 ? interpolateHex(COLORS.accent, COLORS.error, errMix) : COLORS.accent;
        // Long labels shrink or wrap to fit the box; short labels keep the standard size.
        const fit = boxTextFit({ label: labelOf(b), sub, icon: !!icon, boxW, boxH });
        const badge = fit.badge;
        const text = (
          <>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 800,
                fontSize: fit.labelSize,
                lineHeight: fit.labelWrap ? fit.lineHeight : undefined,
                maxWidth: fit.textWidth,
                textAlign: icon ? "left" : "center",
                color: isErr && errT > 0.5 ? COLORS.error : COLORS.text,
              }}
            >
              {labelOf(b)}
            </div>
            {sub ? (
              <div
                style={{
                  fontFamily: FONTS.label,
                  fontWeight: 500,
                  fontSize: fit.subSize,
                  maxWidth: fit.textWidth,
                  color: COLORS.muted,
                }}
              >
                {sub}
              </div>
            ) : null}
          </>
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: boxX + (isErr ? shake : 0),
              top: boxY(i),
              width: boxW,
              height: boxH,
              opacity: enter,
              transform: `translateY(${(1 - enter) * 30}px)`,
              boxSizing: "border-box",
              borderRadius: radius,
              border: `${BOX_BORDER}px solid ${border}`,
              background: isErr ? blend(COLORS.panel, COLORS.errorSoft, errT) : COLORS.panel,
              boxShadow: isErr ? `0 0 ${50 * errT}px ${COLORS.error}66` : "none",
              display: "flex",
              flexDirection: icon ? "row" : "column",
              alignItems: "center",
              // Boxes with an icon: icon hugs the left edge so boxes line up; boxes without one: centered text.
              justifyContent: icon ? "flex-start" : "center",
              gap: icon ? BOX_ICON_GAP : 4,
              padding: icon ? `0 ${BOX_PAD_X}px` : undefined,
            }}
          >
            {icon ? (
              <>
                <div
                  style={{
                    flex: "0 0 auto",
                    width: badge,
                    height: badge,
                    borderRadius: Math.round(radius * 0.9),
                    background: errMix > 0.5 ? COLORS.errorSoft : COLORS.accentSoft,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    boxShadow: photo ? `0 0 0 3px ${iconColor}` : undefined,
                  }}
                >
                  {photo ? (
                    <PhotoImg src={photo} />
                  ) : (
                    <SceneIcon name={icon} size={badge * 0.62} color={iconColor} delay={i * 5 + 3} animate={!continued} />
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 4,
                    flex: "1 1 auto",
                    minWidth: 0,
                    maxWidth: fit.textWidth,
                  }}
                >
                  {text}
                </div>
              </>
            ) : (
              text
            )}
          </div>
        );
      })}

      {v.note ? <Note text={v.note} top={STAGE.y + STAGE.height - noteH + 10} /> : null}
    </>
  );
};

/**
 * "grid" layout: cards in two columns, each with a large photo (or icon) on top and the label below.
 * No arrows: for sets of things (places, dishes, options) rather than a flow.
 */
const DiagramGrid: React.FC<{ scene: DiagramScene; continued: boolean; prevActive: number | null }> = ({
  scene,
  continued,
  prevActive,
}) => {
  const { colors, fonts, radius } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = scene.visual;
  const boxes = v.boxes.slice(0, 4);
  const hasTimeline = !!v.timeline && v.timeline.marks.length > 0;
  const g = gridLayout(boxes.length, hasTimeline, !!v.note);
  const errorIdx = v.error ? boxes.findIndex((b) => labelOf(b) === v.error) : -1;
  const highlightIdx = v.highlight ? boxes.findIndex((b) => labelOf(b) === v.highlight) : -1;
  const errT = interpolate(frame, [0.25 * fps, 0.55 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      {hasTimeline ? <Timeline marks={v.timeline!.marks} active={v.timeline!.active} animate={prevActive !== v.timeline!.active} /> : null}
      {boxes.map((b, i) => {
        const { x, y } = g.cells[i];
        const enter = continued ? 1 : spring({ frame: frame - i * 6, fps, config: { damping: 13 } });
        const tilt = continued ? 0 : (1 - enter) * (i % 2 === 0 ? -6 : 6);
        const isErr = i === errorIdx;
        const isHi = i === highlightIdx;
        const border = isErr ? interpolateHex(colors.panelBorder, colors.error, errT) : isHi ? colors.highlight : colors.panelBorder;
        const photo = photoOf(b);
        const icon = iconOf(b);
        const sub = subOf(b);
        const label = labelOf(b);
        const fit = gridTextFit(label, sub, g.cardW);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: g.cardW,
              height: g.cardH,
              boxSizing: "border-box",
              borderRadius: radius,
              border: `${BOX_BORDER}px solid ${border}`,
              background: isErr ? blend(colors.panel, colors.errorSoft, errT) : colors.panel,
              boxShadow: isHi ? `0 0 40px ${colors.highlight}55` : isErr ? `0 0 ${50 * errT}px ${colors.error}66` : "0 18px 40px rgba(0,0,0,0.35)",
              overflow: "hidden",
              opacity: enter,
              transform: `translateY(${(1 - enter) * 50}px) rotate(${tilt}deg) scale(${isHi ? 1 + 0.04 * interpolate(frame, [0.4 * fps, 0.9 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1})`,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                flex: `0 0 ${g.mediaH}px`,
                background: colors.accentSoft,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {photo ? (
                <PhotoImg src={photo} />
              ) : (
                <SceneIcon name={icon ?? "image"} size={g.mediaH * 0.5} color={isErr && errT > 0.5 ? colors.error : colors.accent} delay={i * 6 + 4} animate={!continued} />
              )}
            </div>
            <div style={{ flex: "1 1 auto", padding: "0 22px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}>
              <div
                style={{
                  fontFamily: fonts.sans,
                  fontWeight: 800,
                  fontSize: fit.labelSize,
                  lineHeight: 1.1,
                  color: isErr && errT > 0.5 ? colors.error : colors.text,
                }}
              >
                {label}
              </div>
              {sub ? (
                <div style={{ fontFamily: fonts.label, fontWeight: 500, fontSize: fit.subSize, lineHeight: 1.2, color: colors.muted }}>{sub}</div>
              ) : null}
            </div>
          </div>
        );
      })}
      {v.note ? <Note text={v.note} top={STAGE.y + STAGE.height - g.noteH + 10} /> : null}
    </>
  );
};

/** Circle drawn progressively around the highlighted box (red for the root cause in the tech style). */
const Circle: React.FC<{ cx: number; cy: number; rx: number; ry: number }> = ({ cx, cy, rx, ry }) => {
  const { colors: COLORS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const drawn = interpolate(frame, [0.3 * fps, 1.1 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={COLORS.highlight}
      strokeWidth={8}
      strokeLinecap="round"
      strokeDasharray={len}
      strokeDashoffset={len * (1 - drawn)}
      transform={`rotate(-4 ${cx} ${cy})`}
    />
  );
};

const Note: React.FC<{ text: string; top: number }> = ({ text, top }) => {
  const { colors: COLORS, fonts: FONTS } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = interpolate(frame, [0.6 * fps, 1 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: STAGE.x,
        width: STAGE.width,
        top,
        opacity: o,
        textAlign: "center",
        fontFamily: FONTS.label,
        fontWeight: 700,
        fontSize: 38,
        color: COLORS.text,
      }}
    >
      {text}
    </div>
  );
};

const hexToRgb = (h: string) => {
  const x = h.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16));
};
const interpolateHex = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};
/** Overlays an rgba color layer on the base, scaled by t. */
const blend = (base: string, overlay: string, t: number) =>
  t <= 0 ? base : `linear-gradient(${overlay.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * t})`)}, ${overlay.replace(/[\d.]+\)$/, (m) => `${parseFloat(m) * t})`)}), ${base}`;
