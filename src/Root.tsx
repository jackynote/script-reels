import { CalculateMetadataFunction, Composition, Still, staticFile } from "remotion";
import { Avatar, AvatarProps } from "./brand/Avatar";
import { COVER, Cover, CoverProps } from "./brand/Cover";
import { YT_BANNER, YoutubeBanner, YoutubeBannerProps } from "./brand/YoutubeBanner";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { parseMedia } from "@remotion/media-parser";
import { DEFAULT_MUSIC_VOLUME } from "./components/BackgroundMusic";
import { Episode, EpisodeProps } from "./Episode";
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
 * Chọn file nhạc nền: `music` truyền vào nếu có ("none" = tắt), nếu không thì
 * episodes/<tập>/music.mp3, rồi music/default.mp3 (nhạc chung của kênh). Không có thì null.
 */
const resolveMusic = async (episode: string, music: string | null | undefined): Promise<string | null> => {
  if (music === null || music === "none") return null;
  if (music) {
    const path = music.replace(/^\.?\/?public\//, "");
    if (!(await exists(path))) throw new Error(`Không tìm thấy nhạc nền public/${path}`);
    return path;
  }
  for (const path of [`episodes/${episode}/music.mp3`, "music/default.mp3"]) {
    if (await exists(path)) return path;
  }
  return null;
};

/**
 * Nạp script.json, captions.json và voice.mp3 của tập rồi tính thời lượng:
 * lấy độ dài giọng đọc nếu có, nếu không thì lấy mốc cuối của kịch bản.
 */
const calculateMetadata: CalculateMetadataFunction<EpisodeProps> = async ({ props }) => {
  const dir = `episodes/${props.episode}`;
  const raw = await fetchJson<EpisodeScript>(`${dir}/script.json`);
  if (!raw) throw new Error(`Không tìm thấy public/${dir}/script.json`);
  const script = withSignature(raw);
  const captions = await fetchJson<CaptionsFile>(`${dir}/captions.json`);

  let audioSeconds = 0;
  const head = await fetch(staticFile(`${dir}/voice.mp3`), { method: "HEAD" });
  const hasVoice = head.ok;
  if (hasVoice) audioSeconds = await getAudioDurationInSeconds(staticFile(`${dir}/voice.mp3`));

  // Đo độ dài các video nền để lặp lại đúng nhịp.
  const videoDurations: Record<string, number> = {};
  const videoSrcs = [script.background, ...script.scenes.map((s) => s.background)]
    .filter((b): b is { video: string } => typeof b === "object" && !!b)
    .map((b) => b.video);
  for (const src of new Set(videoSrcs)) {
    const meta = await parseMedia({ src: staticFile(src), fields: { slowDurationInSeconds: true }, acknowledgeRemotionLicense: true });
    videoDurations[src] = meta.slowDurationInSeconds;
  }

  const musicSrc = await resolveMusic(props.episode, props.music);
  const musicVolume = props.musicVolume ?? DEFAULT_MUSIC_VOLUME;
  if (!(musicVolume >= 0 && musicVolume <= 1)) throw new Error(`musicVolume phải từ 0 đến 1 (nhận được: ${props.musicVolume})`);

  const timing = resolveTiming(script, captions);
  const seconds = Math.max(timing.durationInSeconds, audioSeconds + 0.5);
  return {
    durationInFrames: Math.ceil(seconds * VIDEO.fps),
    props: { ...props, script, captions, hasVoice, videoDurations, musicSrc, musicVolume },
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
  {/* Ảnh nhận diện fanpage: npm run brand */}
  <Still id="Avatar" component={Avatar} width={1080} height={1080} defaultProps={{ variant: "pulse" } as AvatarProps} />
  <Still id="Cover" component={Cover} width={COVER.width} height={COVER.height} defaultProps={{ showSafeArea: false } as CoverProps} />
  <Still id="YoutubeBanner" component={YoutubeBanner} width={YT_BANNER.width} height={YT_BANNER.height} defaultProps={{ showSafeArea: false } as YoutubeBannerProps} />
  </>
);
