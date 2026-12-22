import { CalculateMetadataFunction, Composition, Still, getRemotionEnvironment, staticFile } from "remotion";
import { Avatar, AvatarProps } from "./brand/Avatar";
import { COVER, Cover, CoverProps } from "./brand/Cover";
import { YT_BANNER, YoutubeBanner, YoutubeBannerProps } from "./brand/YoutubeBanner";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { parseMedia } from "@remotion/media-parser";
import { DEFAULT_MUSIC_VOLUME } from "./components/BackgroundMusic";
import { Episode, EpisodeProps } from "./Episode";
import { STYLE_SHEET, StyleSheet, StyleSheetProps } from "./StyleSheet";
import { DEFAULT_STYLE } from "./styles";
import { applyBroll } from "./lib/broll";
import { applyPhotos, photoPath, scenePhotos } from "./lib/photos";
import { resolveTiming } from "./lib/captions";
import { withSignature } from "./series";
import { VIDEO } from "./theme";
import type { CaptionsFile, EpisodeScript } from "./types";

const fetchJson = async <T,>(path: string): Promise<T | null> => {
  const res = await fetch(staticFile(path));
  if (!res.ok) return null;
  return (await res.json()) as T;
};

const exists = async (path: string) => (await fetch(staticFile(path), { method: "HEAD" })).ok;

/**
 * Pick the background music file: the given `music` if any ("none" = off), otherwise
 * episodes/<episode>/music.mp3, then music/default.mp3 (the channel-wide track). null if none.
 */
const resolveMusic = async (episode: string, music: string | null | undefined): Promise<string | null> => {
  if (music === null || music === "none") return null;
  if (music) {
    const path = music.replace(/^\.?\/?public\//, "");
    if (!(await exists(path))) throw new Error(`Background music not found: public/${path}`);
    return path;
  }
  for (const path of [`episodes/${episode}/music.mp3`, "music/default.mp3"]) {
    if (await exists(path)) return path;
  }
  return null;
};

/**
 * Load the episode's script.json, captions.json and voice.mp3, then compute the duration:
 * the voiceover length if present, otherwise the script's last timestamp.
 */
const calculateMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
  const dir = `episodes/${props.episode}`;
  const raw = await fetchJson<EpisodeScript>(`${dir}/script.json`);
  if (!raw) throw new Error(`Not found: public/${dir}/script.json`);
  // Scenes with "broll" / "photo" become video / image backgrounds in public/episodes/<episode>/broll|photos/.
  const script = applyPhotos(applyBroll(withSignature(raw), props.episode), props.episode);
  const captions = await fetchJson<CaptionsFile>(`${dir}/captions.json`);

  let audioSeconds = 0;
  const head = await fetch(staticFile(`${dir}/voice.mp3`), { method: "HEAD" });
  const hasVoice = head.ok;
  if (hasVoice) audioSeconds = await getAudioDurationInSeconds(staticFile(`${dir}/voice.mp3`));

  // Measure background and b-roll video lengths so they loop correctly.
  const videoDurations: Record<string, number> = {};
  const backgrounds = [script.background, ...script.scenes.map((s) => s.background)];
  const photos = new Set([
    ...backgrounds.flatMap((b) => (typeof b === "object" && b && "image" in b ? [b.image] : [])),
    ...script.scenes.flatMap((s) => scenePhotos(s).map((f) => photoPath(props.episode, f))),
  ]);
  // Studio previews with placeholders for photos not downloaded yet; a render needs them all.
  const missingPhotos: string[] = [];
  for (const path of photos) if (!(await exists(path))) missingPhotos.push(path);
  if (missingPhotos.length && !getRemotionEnvironment().isStudio) {
    throw new Error(`Photo not found: public/${missingPhotos[0]}. Download the episode's photos with: npm run photos -- ${props.episode}`);
  }
  const videos = backgrounds.filter(
    (b): b is { video: string; from?: number } => typeof b === "object" && !!b && "video" in b,
  );
  for (const src of new Set(videos.map((b) => b.video))) {
    const isBroll = src.startsWith(`${dir}/broll/`);
    const what = isBroll ? "b-roll" : "background video";
    if (!(await exists(src))) throw new Error(`${what} not found: public/${src}`);
    try {
      const meta = await parseMedia({ src: staticFile(src), fields: { slowDurationInSeconds: true }, acknowledgeRemotionLicense: true });
      videoDurations[src] = meta.slowDurationInSeconds;
    } catch (e) {
      throw new Error(`Could not read ${what} public/${src} (use .mp4 H.264): ${(e as Error).message}`);
    }
  }
  for (const b of videos) {
    const secs = videoDurations[b.video];
    if (b.from && secs && b.from >= secs) {
      throw new Error(`public/${b.video} is only ${secs.toFixed(1)}s long; "from": ${b.from} is past the end of the clip.`);
    }
  }

  const musicSrc = await resolveMusic(props.episode, props.music);
  const musicVolume = props.musicVolume ?? DEFAULT_MUSIC_VOLUME;
  if (!(musicVolume >= 0 && musicVolume <= 1)) throw new Error(`musicVolume must be from 0 to 1 (got: ${props.musicVolume})`);

  const timing = resolveTiming(script, captions);
  const seconds = Math.max(timing.durationInSeconds, audioSeconds + 0.5);
  return {
    durationInFrames: Math.ceil(seconds * VIDEO.fps),
    props: { ...props, script, captions, hasVoice, videoDurations, musicSrc, musicVolume, missingPhotos },
  };
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="Episode"
    component={Episode}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.fps * 60}
    defaultProps={{ episode: "01-knight-capital" } as EpisodeProps}
    calculateMetadata={calculateMetadata}
  />
  {/* All scene types in one style, for designing a style: npm run style:sheet -- <name> */}
  <Composition
    id="StyleSheet"
    component={StyleSheet}
    width={STYLE_SHEET.width}
    height={STYLE_SHEET.height}
    fps={VIDEO.fps}
    durationInFrames={STYLE_SHEET.frames}
    defaultProps={{ style: DEFAULT_STYLE } as StyleSheetProps}
  />
  {/* Fanpage branding images: npm run brand */}
  <Still id="Avatar" component={Avatar} width={1080} height={1080} defaultProps={{ variant: "pulse" } as AvatarProps} />
  <Still id="Cover" component={Cover} width={COVER.width} height={COVER.height} defaultProps={{ showSafeArea: false } as CoverProps} />
  <Still id="YoutubeBanner" component={YoutubeBanner} width={YT_BANNER.width} height={YT_BANNER.height} defaultProps={{ showSafeArea: false } as YoutubeBannerProps} />
  </>
);
