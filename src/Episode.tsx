import { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AlarmVignette, Background } from "./components/Background";
import { BackgroundMusic } from "./components/BackgroundMusic";
import { DraftBanner } from "./components/DraftBanner";
import { SectionTag } from "./components/SectionTag";
import { Subtitles } from "./components/Subtitles";
import { estimateWords, resolveTiming } from "./lib/captions";
import { Diagram } from "./scenes/Diagram";
import { Hook } from "./scenes/Hook";
import { Lesson } from "./scenes/Lesson";
import { Signature } from "./scenes/Signature";
import type { BackgroundSpec, CaptionsFile, EpisodeScript, Scene } from "./types";

export interface EpisodeProps extends Record<string, unknown> {
  /** Tên thư mục trong public/episodes, ví dụ "01-knight-capital". */
  episode: string;
  /** Các trường dưới do calculateMetadata tự nạp, không cần truyền. */
  script?: EpisodeScript | null;
  captions?: CaptionsFile | null;
  hasVoice?: boolean;
  videoDurations?: Record<string, number>;
  /**
   * Nhạc nền: đường dẫn trong public/ (ví dụ "music/default.mp3"), hoặc "none" để tắt.
   * Bỏ trống thì tự tìm episodes/<tập>/music.mp3, rồi music/default.mp3; không có thì không có nhạc.
   */
  music?: string | null;
  /** Âm lượng nhạc nền 0..1, mặc định 0.12. */
  musicVolume?: number;
  /** Do calculateMetadata tự điền: file nhạc nền thực sự dùng, null = không có nhạc. */
  musicSrc?: string | null;
}

const sameDiagram = (a: Scene | undefined, b: Scene) =>
  a?.type === "diagram" && b.type === "diagram" && JSON.stringify(a.visual.boxes) === JSON.stringify(b.visual.boxes);

export const Episode: React.FC<EpisodeProps> = ({ episode, script, captions, hasVoice, videoDurations, musicSrc, musicVolume }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const timing = useMemo(() => (script ? resolveTiming(script, captions ?? null) : null), [script, captions]);
  const words = useMemo(
    () => (captions?.words?.length ? captions.words : timing ? estimateWords(timing.scenes) : []),
    [captions, timing],
  );

  if (!script || !timing) {
    return (
      <AbsoluteFill style={{ background: "#000", color: "#fff", fontSize: 40, padding: 80 }}>
        Không đọc được public/episodes/{episode}/script.json
      </AbsoluteFill>
    );
  }

  // Gom các cảnh liền nhau có cùng nền thành một đoạn để nền chạy liên tục, không giật.
  const bgRuns: { spec: BackgroundSpec; from: number; to: number }[] = [];
  timing.scenes.forEach(({ scene, start, end }, i) => {
    const spec = scene.background ?? script.background ?? "network";
    const last = bgRuns[bgRuns.length - 1];
    const from = i === 0 ? 0 : Math.round(start * fps);
    const to = i === timing.scenes.length - 1 ? durationInFrames : Math.round(end * fps);
    if (last && JSON.stringify(last.spec) === JSON.stringify(spec)) last.to = to;
    else bgRuns.push({ spec, from, to });
  });

  return (
    <AbsoluteFill>
      {bgRuns.map((r, i) => (
        <Sequence key={`bg${i}`} from={r.from} durationInFrames={Math.max(1, r.to - r.from)} name={`Nền: ${typeof r.spec === "string" ? r.spec : r.spec.video}`}>
          <Background spec={r.spec} videoDurations={videoDurations} />
        </Sequence>
      ))}
      {timing.scenes.map(({ scene, start, end }, i) => {
        const from = Math.round(start * fps);
        const dur = Math.max(1, Math.round(end * fps) - from);
        const prev = timing.scenes[i - 1]?.scene;
        const continued = sameDiagram(prev, scene);
        const prevActive = prev?.type === "diagram" && prev.visual.timeline ? prev.visual.timeline.active : null;
        const prevError = prev?.type === "diagram" ? prev.visual.error ?? null : null;
        return (
          <Sequence
            key={i}
            from={from}
            durationInFrames={dur}
            name={`${i + 1}. ${scene.type}`}
            style={{
              translate: "30px 0px"
            }}
          >
            {scene.type === "diagram" && scene.visual.error ? <AlarmVignette /> : null}
            <SceneFrame fade={!continued}>
              <SectionTag section={scene.section} />
              {scene.type === "hook" ? <Hook scene={scene} /> : null}
              {scene.type === "diagram" ? (
                <Diagram scene={scene} continued={continued} prevActive={prevActive} prevError={prevError} />
              ) : null}
              {scene.type === "lesson" ? <Lesson scene={scene} durationInFrames={dur} /> : null}
              {scene.type === "signature" ? <Signature scene={scene} durationInFrames={dur} /> : null}
            </SceneFrame>
          </Sequence>
        );
      })}
      <Subtitles words={words} />
      {script.unverified ? <DraftBanner /> : null}
      {hasVoice ? <Audio src={staticFile(`episodes/${episode}/voice.mp3`)} /> : null}
      {musicSrc ? <BackgroundMusic src={musicSrc} volume={musicVolume} /> : null}
    </AbsoluteFill>
  );
};

/** Mờ dần vào đầu cảnh (bỏ qua khi cảnh nối tiếp cùng sơ đồ). */
const SceneFrame: React.FC<{ fade: boolean; children: React.ReactNode }> = ({ fade, children }) => {
  const frame = useCurrentFrame();
  const o = fade ? interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
