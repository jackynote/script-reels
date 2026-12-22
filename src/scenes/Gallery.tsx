import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PhotoImg } from "../components/Media";
import { useStyle } from "../components/StyleContext";
import { TIMELINE_HEIGHT } from "../layout";
import { textWidth } from "../lib/textFit";
import { STAGE } from "../theme";
import type { GalleryScene } from "../types";
import { Timeline } from "./Timeline";

/** Where each print lands (center as a fraction of the area) and its tilt, by number of photos. */
const SPOTS: Record<number, { cx: number; cy: number; rot: number }[]> = {
  2: [
    { cx: 0.36, cy: 0.27, rot: -6 },
    { cx: 0.64, cy: 0.71, rot: 5 },
  ],
  // Left/right columns don't overlap, so no print hides another's caption.
  3: [
    { cx: 0.29, cy: 0.23, rot: -7 },
    { cx: 0.72, cy: 0.48, rot: 6 },
    { cx: 0.3, cy: 0.76, rot: -3 },
  ],
  4: [
    { cx: 0.29, cy: 0.24, rot: -6 },
    { cx: 0.71, cy: 0.3, rot: 5 },
    { cx: 0.31, cy: 0.73, rot: 4 },
    { cx: 0.69, cy: 0.77, rot: -5 },
  ],
};
const WIDTH: Record<number, number> = { 2: 450, 3: 360, 4: 350 };

/**
 * Photos as instant-camera prints that drop onto the frame one by one (spread over the first ~60% of
 * the scene, in narration order), settle at a tilt, then float gently. Each print has a caption strip.
 */
export const Gallery: React.FC<{ scene: GalleryScene; durationInFrames: number; prevActive: number | null }> = ({
  scene,
  durationInFrames,
  prevActive,
}) => {
  const { colors, fonts } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = scene.visual;
  const items = v.items.slice(0, 4);
  const n = Math.max(2, items.length);
  const spots = SPOTS[n];
  const w = WIDTH[n];
  const photoH = Math.round(w * 0.78);
  const pad = 16;
  const capH = 74;
  const hasTimeline = !!v.timeline && v.timeline.marks.length > 0;
  const top = STAGE.y + (hasTimeline ? TIMELINE_HEIGHT + 10 : 0);
  const areaH = STAGE.y + STAGE.height - top;
  const step = Math.max(0.5 * fps, (durationInFrames * 0.6) / items.length);

  return (
    <>
      {hasTimeline ? <Timeline marks={v.timeline!.marks} active={v.timeline!.active} animate={prevActive !== v.timeline!.active} /> : null}
      {items.map((it, i) => {
        const s = spots[i];
        const at = 0.15 * fps + i * step;
        const drop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 110 } });
        const t = frame / fps;
        const float = drop >= 0.99 ? Math.sin(t * 1.3 + i * 1.7) * 4 : 0;
        const rot = s.rot + (1 - drop) * (i % 2 === 0 ? -14 : 14);
        const cap = it.caption ?? "";
        const capSize = cap ? Math.min(34, ((w - pad * 2) * 0.95) / Math.max(textWidth(cap, 1, "sans800"), 0.01)) : 0;
        const h = pad + photoH + capH;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: STAGE.x + s.cx * STAGE.width - w / 2,
              top: top + s.cy * areaH - h / 2 + float,
              width: w,
              height: h,
              boxSizing: "border-box",
              padding: `${pad}px ${pad}px 0`,
              background: colors.text,
              borderRadius: 6,
              boxShadow: `0 ${10 + 20 * drop}px ${30 + 30 * drop}px rgba(0, 0, 0, ${0.25 + 0.25 * drop})`,
              opacity: interpolate(drop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `rotate(${rot}deg) scale(${1.35 - 0.35 * drop})`,
              zIndex: i,
            }}
          >
            <div style={{ width: w - pad * 2, height: photoH, overflow: "hidden", borderRadius: 2, background: colors.panel }}>
              <PhotoImg src={it.photo} />
            </div>
            <div
              style={{
                height: capH,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.sans,
                fontWeight: 800,
                fontSize: capSize,
                color: colors.bg,
                whiteSpace: "nowrap",
              }}
            >
              {cap}
            </div>
          </div>
        );
      })}
    </>
  );
};
