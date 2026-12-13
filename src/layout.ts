/**
 * Kích thước khung và vùng an toàn, không phụ thuộc Remotion, để cả template lẫn
 * scripts (npm run check) dùng chung. theme.ts xuất lại các hằng này.
 */
export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/**
 * Vùng an toàn của Reels (px trên khung 1080×1920).
 * Phía dưới có caption, tên kênh và thanh nhạc; mép phải có nút thích,
 * bình luận, chia sẻ; phía trên có thanh tiêu đề.
 * Nếu chạy quảng cáo (Meta khuyên chừa khoảng 35% phía dưới), tăng bottom lên ~670.
 */
export const SAFE = {
  top: 220,
  bottom: 420,
  left: 72,
  right: 150,
} as const;

/** Vùng nội dung còn lại sau khi trừ vùng an toàn. */
export const CONTENT = {
  x: SAFE.left,
  y: SAFE.top,
  width: VIDEO.width - SAFE.left - SAFE.right,
  height: VIDEO.height - SAFE.top - SAFE.bottom,
} as const;

/** Phụ đề nằm ngay trên vùng an toàn phía dưới. */
export const SUBTITLE_BAND = {
  height: 230,
} as const;

/** Vùng vẽ hình chính: dưới nhãn phần, trên dải phụ đề. */
export const STAGE = {
  x: CONTENT.x,
  y: CONTENT.y + 80,
  width: CONTENT.width,
  height: CONTENT.height - 80 - SUBTITLE_BAND.height - 20,
} as const;

/** Chiều cao dải mốc thời gian phía trên sơ đồ. */
export const TIMELINE_HEIGHT = 130;

/** Bố cục cảnh sơ đồ: vị trí, kích thước các hộp. Dùng chung cho Diagram và npm run check. */
export const diagramLayout = (n: number, hasTimeline: boolean, hasNote: boolean) => {
  const top = STAGE.y + (hasTimeline ? TIMELINE_HEIGHT + 30 : 20);
  const noteH = hasNote ? 120 : 0;
  const areaH = STAGE.y + STAGE.height - top - noteH;
  const arrowH = 70;
  const boxH = Math.min(150, (areaH - arrowH * (n - 1)) / n);
  const totalH = boxH * n + arrowH * (n - 1);
  const y0 = top + (areaH - totalH) / 2;
  const boxW = Math.min(620, STAGE.width - 80);
  const boxX = STAGE.x + (STAGE.width - boxW) / 2;
  return { top, noteH, areaH, arrowH, boxH, totalH, y0, boxW, boxX };
};
