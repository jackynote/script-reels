import { SAFE, VIDEO } from "../theme";
import { useStyle } from "./StyleContext";

/** Warning strip for drafts containing unverified figures. */
export const DraftBanner: React.FC = () => {
  const { colors: COLORS, fonts: FONTS } = useStyle();
  return (
  <div
    style={{
      position: "absolute",
      top: SAFE.top - 90,
      left: SAFE.left,
      width: VIDEO.width - SAFE.left - SAFE.right,
      padding: "10px 0",
      textAlign: "center",
      border: `3px dashed ${COLORS.muted}`,
      color: COLORS.muted,
      fontFamily: FONTS.label,
      fontWeight: 700,
      fontSize: 26,
      letterSpacing: 1,
    }}
  >
    DRAFT · UNVERIFIED FIGURES
  </div>
);
};
