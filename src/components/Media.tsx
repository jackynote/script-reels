import { createContext, useContext } from "react";
import { Img, staticFile } from "remotion";
import { photoPath } from "../lib/photos";
import { SceneIcon } from "./Icon";
import { useStyle } from "./StyleContext";
import { CONTENT, SAFE } from "../theme";

/** Which episode is playing, so scenes can find photos in public/episodes/<episode>/photos/. */
const EpisodeContext = createContext<string | null>(null);
export const EpisodeProvider = EpisodeContext.Provider;

/**
 * Photos (paths under public/) that are listed in script.json but not downloaded yet. Studio still previews
 * the episode and draws a placeholder in their place; a render stops with an error instead (see Root.tsx).
 */
const MissingPhotosContext = createContext<ReadonlySet<string>>(new Set());
export const MissingPhotosProvider = MissingPhotosContext.Provider;
export const usePhotoMissing = (publicPath: string) => useContext(MissingPhotosContext).has(publicPath);

/** Stand-in for a photo: the style's accent gradient with an image icon. */
export const PhotoPlaceholder: React.FC<{ style?: React.CSSProperties; iconSize?: number }> = ({ style, iconSize = 64 }) => {
  const { colors } = useStyle();
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `linear-gradient(135deg, ${colors.accent}55, ${colors.accent2}55), ${colors.panel}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      <SceneIcon name="image" size={iconSize} color={colors.text} animate={false} />
    </div>
  );
};

/**
 * A photo from the episode's photos/ folder, covering its box (object-fit: cover).
 * Outside an episode (the StyleSheet preview), or while the photo isn't downloaded yet, it draws a placeholder.
 */
export const PhotoImg: React.FC<{ src: string; style?: React.CSSProperties; focus?: number }> = ({ src, style, focus = 0.5 }) => {
  const episode = useContext(EpisodeContext);
  const missing = useContext(MissingPhotosContext);
  const box: React.CSSProperties = { width: "100%", height: "100%", display: "block", ...style };
  if (!episode || missing.has(photoPath(episode, src))) return <PhotoPlaceholder style={box} />;
  return (
    <Img
      src={staticFile(photoPath(episode, src))}
      style={{ ...box, objectFit: "cover", objectPosition: `${focus * 100}% 50%` }}
    />
  );
};

/** Small photo attribution, top right inside the safe area (CC BY licenses require credit). */
export const PhotoCredit: React.FC<{ text: string }> = ({ text }) => {
  const { fonts } = useStyle();
  return (
    <div
      style={{
        position: "absolute",
        top: CONTENT.y + 4,
        right: SAFE.right,
        maxWidth: CONTENT.width * 0.6,
        textAlign: "right",
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 20,
        lineHeight: 1.3,
        color: "rgba(255, 255, 255, 0.72)",
        textShadow: "0 1px 4px rgba(0, 0, 0, 0.8)",
      }}
    >
      {text}
    </div>
  );
};
