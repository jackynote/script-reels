import { Audio, interpolate, staticFile, useVideoConfig } from "remotion";

/** Âm lượng mặc định của nhạc nền (0..1). 0.12 ≈ -18 dB, đủ nhỏ để không lấn giọng đọc. */
export const DEFAULT_MUSIC_VOLUME = 0.12;
/** Thời gian fade vào và fade ra (giây). */
const FADE_IN = 1;
const FADE_OUT = 2;

/**
 * Nhạc nền chạy suốt video dưới giọng đọc: nhỏ, fade vào đầu và fade ra cuối,
 * tự lặp lại khi nhạc ngắn hơn video, tự cắt khi hết video.
 * `src` là đường dẫn trong public/, ví dụ "music/default.mp3".
 */
export const BackgroundMusic: React.FC<{ src: string; volume?: number }> = ({ src, volume = DEFAULT_MUSIC_VOLUME }) => {
  const { fps, durationInFrames } = useVideoConfig();
  // Video rất ngắn thì rút ngắn fade, giữ các mốc tăng dần cho interpolate.
  const fadeIn = Math.max(1, Math.min(FADE_IN * fps, Math.floor(durationInFrames / 3)));
  const fadeOutStart = Math.max(fadeIn + 1, durationInFrames - FADE_OUT * fps);
  const end = Math.max(fadeOutStart + 1, durationInFrames);
  return (
    <Audio
      src={staticFile(src)}
      loop
      // "extend": frame tính liên tục qua các vòng lặp, để fade chỉ chạy ở đầu và cuối video.
      loopVolumeCurveBehavior="extend"
      volume={(f) =>
        interpolate(f, [0, fadeIn, fadeOutStart, end], [0, volume, volume, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
      name="Nhạc nền"
    />
  );
};
