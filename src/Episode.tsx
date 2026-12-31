import { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AlarmVignette, Background } from "./components/Background";
import { BackgroundMusic } from "./components/BackgroundMusic";
import { Decor } from "./components/Decor";
import { DraftBanner } from "./components/DraftBanner";
import { EpisodeProvider, MissingPhotosProvider, PhotoCredit } from "./components/Media";
import { SectionTag } from "./components/SectionTag";
import { StyleProvider } from "./components/StyleContext";
import { Subtitles } from "./components/Subtitles";
import { estimateWords, resolveTiming, emphasizedWords } from "./lib/captions";
import { Diagram } from "./scenes/Diagram";
import { Hook } from "./scenes/Hook";
import { Lesson } from "./scenes/Lesson";
import { Gallery } from "./scenes/Gallery";
import { Photo } from "./scenes/Photo";
import { Route } from "./scenes/Route";
import { List } from "./scenes/List";
import { Vocab } from "./scenes/Vocab";
import { Quiz } from "./scenes/Quiz";
import { Compare } from "./scenes/Compare";
import { Stick } from "./scenes/Stick";
import { creditLine, scenePhotos } from "./lib/photos";
import { Signature } from "./scenes/Signature";
import { resolveStyle } from "./styles";
import type { BackgroundSpec, CaptionsFile, EpisodeScript, Scene } from "./types";

export interface EpisodeProps extends Record<string, unknown> {
  /** Folder name under public/episodes, e.g. "01-knight-capital". */
  episode: string;
  /** The fields below are loaded by calculateMetadata; no need to pass them. */
  script?: EpisodeScript | null;
  captions?: CaptionsFile | null;
  hasVoice?: boolean;
  videoDurations?: Record<string, number>;
  /**
   * Background music: a path under public/ (e.g. "music/default.mp3"), or "none" to turn it off.
   * If omitted, looks for episodes/<episode>/music.mp3, then music/default.mp3; otherwise no music.
   */
  music?: string | null;
  /** Background music volume 0..1, default 0.12. */
  musicVolume?: number;
  /** Filled in by calculateMetadata: the music file actually used, null = no music. */
  musicSrc?: string | null;
  /** Filled in by calculateMetadata in Studio: photos (paths under public/) not downloaded yet, drawn as placeholders. */
  missingPhotos?: string[];
}

const sameDiagram = (a: Scene | undefined, b: Scene) =>
  a?.type === "diagram" && b.type === "diagram" && JSON.stringify(a.visual.boxes) === JSON.stringify(b.visual.boxes);
const sameList = (a: Scene | undefined, b: Scene) =>
  a?.type === "list" && b.type === "list" && JSON.stringify(a.visual.items) === JSON.stringify(b.visual.items);
const sameQuiz = (a: Scene | undefined, b: Scene) =>
  a?.type === "quiz" && b.type === "quiz" && a.visual.question === b.visual.question && JSON.stringify(a.visual.options) === JSON.stringify(b.visual.options);

export const Episode: React.FC<EpisodeProps> = ({ episode, script, captions, hasVoice, videoDurations, musicSrc, musicVolume, missingPhotos }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const timing = useMemo(() => (script ? resolveTiming(script, captions ?? null) : null), [script, captions]);
  const words = useMemo(
    () => (captions?.words?.length ? captions.words : timing ? estimateWords(timing.scenes) : []),
    [captions, timing],
  );
  // Scene keywords, underlined in the subtitles while that scene plays.
  const emphasis = useMemo(
    () => emphasizedWords(words, (timing?.scenes ?? []).map(({ scene, start, end }) => ({ start, end, keywords: scene.keywords }))),
    [words, timing],
  );

  const style = resolveStyle(script?.style);
  const missing = useMemo(() => new Set(missingPhotos ?? []), [missingPhotos]);

  if (!script || !timing) {
    return (
      <AbsoluteFill style={{ background: "#000", color: "#fff", fontSize: 40, padding: 80 }}>
        Could not read public/episodes/{episode}/script.json
      </AbsoluteFill>
    );
  }

  // Merge consecutive scenes with the same background into one run so it plays continuously, without jumps.
  const bgRuns: { spec: BackgroundSpec; from: number; to: number }[] = [];
  timing.scenes.forEach(({ scene, start, end }, i) => {
    const spec = scene.background ?? script.background ?? style.background;
    const last = bgRuns[bgRuns.length - 1];
    const from = i === 0 ? 0 : Math.round(start * fps);
    const to = i === timing.scenes.length - 1 ? durationInFrames : Math.round(end * fps);
    if (last && JSON.stringify(last.spec) === JSON.stringify(spec)) last.to = to;
    else bgRuns.push({ spec, from, to });
  });

  return (
    <StyleProvider value={style}>
    <EpisodeProvider value={episode}>
    <MissingPhotosProvider value={missing}>
    <AbsoluteFill>
      {bgRuns.map((r, i) => (
        <Sequence key={`bg${i}`} from={r.from} durationInFrames={Math.max(1, r.to - r.from)} name={`Background: ${typeof r.spec === "string" ? r.spec : "image" in r.spec ? r.spec.image : r.spec.video}`}>
          <Background spec={r.spec} videoDurations={videoDurations} />
        </Sequence>
      ))}
      <Decor />
      {timing.scenes.map(({ scene, start, end }, i) => {
        const from = Math.round(start * fps);
        const dur = Math.max(1, Math.round(end * fps) - from);
        const prev = timing.scenes[i - 1]?.scene;
        const continued = sameDiagram(prev, scene) || sameList(prev, scene) || sameQuiz(prev, scene);
        const prevActive = (prev?.type === "diagram" || prev?.type === "gallery") && prev.visual.timeline ? prev.visual.timeline.active : null;
        const credit = creditLine(scenePhotos(scene), script.photos);
        const prevError = prev?.type === "diagram" ? prev.visual.error ?? null : null;
        return (
          <Sequence
            key={i}
            from={from}
            durationInFrames={dur}
            name={`${i + 1}. ${scene.type}`}
          >
            {scene.type === "diagram" && scene.visual.error ? <AlarmVignette /> : null}
            <SceneFrame fade={!continued}>
              <SectionTag section={scene.section} labels={script.sectionLabels} />
              {scene.type === "hook" ? <Hook scene={scene} /> : null}
              {scene.type === "diagram" ? (
                <Diagram scene={scene} continued={continued} prevActive={prevActive} prevError={prevError} />
              ) : null}
              {scene.type === "lesson" ? <Lesson scene={scene} durationInFrames={dur} /> : null}
              {scene.type === "recap" ? <Lesson scene={{ ...scene, type: "lesson" }} durationInFrames={dur} /> : null}
              {scene.type === "list" ? (
                <List
                  scene={scene}
                  continued={continued}
                  prevReveal={prev?.type === "list" ? prev.visual.reveal ?? prev.visual.items.length : 0}
                  prevActive={prev?.type === "list" ? prev.visual.active ?? null : null}
                />
              ) : null}
              {scene.type === "vocab" ? <Vocab scene={scene} durationInFrames={dur} /> : null}
              {scene.type === "quiz" ? <Quiz scene={scene} durationInFrames={dur} continued={continued} /> : null}
              {scene.type === "compare" ? <Compare scene={scene} durationInFrames={dur} /> : null}
              {scene.type === "stick" ? <Stick scene={scene} start={start} end={end} words={words} /> : null}
              {scene.type === "signature" ? <Signature scene={scene} durationInFrames={dur} /> : null}
              {scene.type === "photo" ? <Photo scene={scene} /> : null}
              {scene.type === "gallery" ? <Gallery scene={scene} durationInFrames={dur} prevActive={prevActive} /> : null}
              {scene.type === "route" ? <Route scene={scene} durationInFrames={dur} /> : null}
              {credit ? <PhotoCredit text={credit} /> : null}
            </SceneFrame>
          </Sequence>
        );
      })}
      <Subtitles words={words} emphasis={emphasis} />
      {script.unverified ? <DraftBanner /> : null}
      {hasVoice ? <Audio src={staticFile(`episodes/${episode}/voice.mp3`)} /> : null}
      {musicSrc ? <BackgroundMusic src={musicSrc} volume={musicVolume} /> : null}
    </AbsoluteFill>
    </MissingPhotosProvider>
    </EpisodeProvider>
    </StyleProvider>
  );
};

/** Fade in at the start of a scene (skipped when the scene continues the same diagram). */
const SceneFrame: React.FC<{ fade: boolean; children: React.ReactNode }> = ({ fade, children }) => {
  const frame = useCurrentFrame();
  const o = fade ? interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
