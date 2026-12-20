import { COLORS, FONTS, SAFE, VIDEO } from "../theme";

/** Warning strip for drafts containing unverified figures. */
export const DraftBanner: React.FC = () => (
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
      fontFamily: FONTS.mono,
      fontWeight: 700,
      fontSize: 26,
      letterSpacing: 1,
    }}
  >
    BẢN NHÁP · SỐ LIỆU CHƯA KIỂM CHỨNG
  </div>
);
