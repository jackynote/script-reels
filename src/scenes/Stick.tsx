import { useCallback, useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useStyle } from "../components/StyleContext";
import { findCue } from "../lib/cues";
import { VIDEO } from "../theme";
import type { CaptionWord, StickScene } from "../types";
import { drawStage } from "./stick/stage";

/**
 * Stick figures acting out the story, drawn on one canvas. Actions are tied to phrases in the narration,
 * so they line up again with a new voiceover. Colors come from the episode's style.
 */
export const Stick: React.FC<{
  scene: StickScene;
  /** Start and end of the scene within the episode (seconds). */
  start: number;
  end: number;
  words: CaptionWord[];
}> = ({ scene, start, end, words }) => {
  const { colors, fonts } = useStyle();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const find = useCallback((phrase: string) => findCue(words, phrase, start, end), [words, start, end]);
  const input = { t: frame / fps, stage: scene.visual, find, colors };

  // Labels are HTML so they use the loaded fonts; the scratch canvas is only there to work them out.
  const scratch = useMemo(() => document.createElement("canvas").getContext("2d"), []);
  const labels = scratch ? drawStage(scratch, input) : [];
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, VIDEO.width, VIDEO.height);
    drawStage(c, input);
  });

  return (
    <AbsoluteFill>
      <canvas ref={ref} width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", left: 0, top: 0 }} />
      {labels.map((l, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: l.x,
            top: l.y,
            transform: "translate(-50%, -50%)",
            opacity: l.alpha,
            whiteSpace: "nowrap",
            fontFamily: fonts.label,
            fontWeight: 700,
            fontSize: l.size,
            lineHeight: 1.2,
            color: l.color,
          }}
        >
          {l.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};
