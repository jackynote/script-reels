import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { VIDEO } from "../theme";
import { SceneIcon } from "./Icon";
import { useStyle } from "./StyleContext";

/** Spots around the edges of the frame (fractions of width/height), away from the main content. */
const SPOTS = [
  { x: 0.1, y: 0.07 },
  { x: 0.86, y: 0.055 },
  { x: 0.06, y: 0.42 },
  { x: 0.93, y: 0.5 },
  { x: 0.12, y: 0.88 },
  { x: 0.82, y: 0.92 },
];

/**
 * The style's decor icons (StylePreset.decor) drifting slowly and faintly around the edges of the frame,
 * for life between scenes. Renders nothing when the style has no decor (e.g. "tech").
 */
export const Decor: React.FC = () => {
  const { decor, colors } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!decor?.length) return null;
  const t = frame / fps;
  return (
    <>
      {SPOTS.map((s, i) => {
        const name = decor[i % decor.length];
        const size = 54 + random(`ds${i}`) * 36;
        const ph = random(`dp${i}`) * Math.PI * 2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x * VIDEO.width - size / 2 + Math.sin(t * 0.35 + ph) * 18,
              top: s.y * VIDEO.height - size / 2 + Math.cos(t * 0.28 + ph) * 22,
              transform: `rotate(${Math.sin(t * 0.3 + ph) * 14}deg)`,
              opacity: 0.16,
            }}
          >
            <SceneIcon name={name} size={size} color={colors.accent} animate={false} strokeWidth={1.6} />
          </div>
        );
      })}
    </>
  );
};
