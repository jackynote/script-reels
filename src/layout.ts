/**
 * Frame dimensions and safe areas, free of Remotion dependencies so both the template and
 * scripts (npm run check) can share them. theme.ts re-exports these constants.
 */
export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

/**
 * Reels safe area (px on a 1080×1920 frame).
 * The bottom has the caption, channel name and music bar; the right edge has the like,
 * comment and share buttons; the top has the title bar.
 * If running ads (Meta recommends leaving ~35% at the bottom), raise bottom to ~670.
 */
export const SAFE = {
  top: 220,
  bottom: 420,
  left: 72,
  right: 150,
} as const;

/** Content area left after subtracting the safe area. */
export const CONTENT = {
  x: SAFE.left,
  y: SAFE.top,
  width: VIDEO.width - SAFE.left - SAFE.right,
  height: VIDEO.height - SAFE.top - SAFE.bottom,
} as const;

/** Subtitles sit just above the bottom safe area. */
export const SUBTITLE_BAND = {
  height: 230,
} as const;

/** Main drawing area: below the section label, above the subtitle band. */
export const STAGE = {
  x: CONTENT.x,
  y: CONTENT.y + 80,
  width: CONTENT.width,
  height: CONTENT.height - 80 - SUBTITLE_BAND.height - 20,
} as const;

/** Height of the timeline band above the diagram. */
export const TIMELINE_HEIGHT = 130;

/** Diagram scene layout: box positions and sizes. Shared by Diagram and npm run check. */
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

/**
 * Diagram "grid" layout: 1–4 cards in two columns (an odd last card is centered), each with a media
 * area on top (photo or icon) and the label below. Shared by Diagram and npm run check.
 */
export const gridLayout = (n: number, hasTimeline: boolean, hasNote: boolean) => {
  const top = STAGE.y + (hasTimeline ? TIMELINE_HEIGHT + 30 : 20);
  const noteH = hasNote ? 120 : 0;
  const areaH = STAGE.y + STAGE.height - top - noteH;
  const gap = 32;
  const cols = n === 1 ? 1 : 2;
  const rows = Math.ceil(n / cols);
  const cardW = cols === 1 ? Math.min(520, STAGE.width) : (STAGE.width - gap) / 2;
  const cardH = Math.min(cardW * 1.15, (areaH - gap * (rows - 1)) / rows);
  const mediaH = Math.round(cardH * 0.62);
  const y0 = top + (areaH - (cardH * rows + gap * (rows - 1))) / 2;
  const cells = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols);
    const inRow = Math.min(cols, n - r * cols);
    const c = i % cols;
    const rowW = inRow * cardW + (inRow - 1) * gap;
    const x0 = STAGE.x + (STAGE.width - rowW) / 2;
    return { x: x0 + c * (cardW + gap), y: y0 + r * (cardH + gap) };
  });
  return { top, noteH, areaH, cardW, cardH, mediaH, gap, cells };
};
