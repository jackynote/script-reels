import { Audio, interpolate, staticFile, useVideoConfig } from "remotion";

/** Default background music volume (0..1). 0.12 ≈ -18 dB, quiet enough not to drown out the voiceover. */
export const DEFAULT_MUSIC_VOLUME = 0.12;
/** Fade-in and fade-out durations (seconds). */
const FADE_IN = 1;
const FADE_OUT = 2;

/**
 * Background music under the voiceover for the whole video: quiet, fading in at the start and out at the end,
 * looping when the track is shorter than the video and cut off when the video ends.
 * `src` is a path inside public/, e.g. "music/default.mp3".
 */
export const BackgroundMusic: React.FC<{ src: string; volume?: number }> = ({ src, volume = DEFAULT_MUSIC_VOLUME }) => {
  const { fps, durationInFrames } = useVideoConfig();
  // Shorten the fades for very short videos, keeping the interpolate points strictly increasing.
  const fadeIn = Math.max(1, Math.min(FADE_IN * fps, Math.floor(durationInFrames / 3)));
  const fadeOutStart = Math.max(fadeIn + 1, durationInFrames - FADE_OUT * fps);
  const end = Math.max(fadeOutStart + 1, durationInFrames);
  return (
    <Audio
      src={staticFile(src)}
      loop
      // "extend": the frame keeps counting across loops, so the fades only run at the start and end of the video.
      loopVolumeCurveBehavior="extend"
      volume={(f) =>
        interpolate(f, [0, fadeIn, fadeOutStart, end], [0, volume, volume, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
      name="Background music"
    />
  );
};
