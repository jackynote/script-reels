/**
 * Estimate text width and pick font sizes for fixed-height box content (diagram scene),
 * so long labels don't overflow the frame. No Remotion dependency: shared with npm run check.
 */

/**
 * Glyph widths of Be Vietnam Pro ExtraBold (800), in 1/1000 em, read from the hmtx table of
 * public/fonts/BeVietnamPro-ExtraBold.ttf. The i-th character of SANS_800_CHARS has width SANS_800_WIDTHS[i].
 */
const SANS_800_CHARS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ";
const SANS_800_WIDTHS = [230,361,416,858,651,878,770,237,458,458,519,666,361,606,352,553,708,446,669,687,723,689,706,599,679,706,352,361,579,761,579,637,1023,780,721,781,758,649,647,793,740,301,499,728,650,900,754,829,690,828,726,677,698,742,758,1074,786,736,669,519,546,519,629,747,317,663,673,635,673,624,416,665,617,306,310,613,299,897,607,663,673,673,441,546,441,596,600,888,624,601,527,498,443,498,498,780,780,780,780,651,651,651,305,305,829,829,829,829,746,746,736,667,667,667,667,621,621,621,311,311,660,660,660,660,605,605,601,780,667,783,692,305,311,746,605,829,678,746,598,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,651,621,651,621,651,621,651,621,651,621,651,621,651,621,651,621,305,311,305,311,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,650,829,660,746,605,746,605,746,605,746,605,746,605,746,605,746,605,736,601,736,601,736,601,736,601];
const SANS_800 = new Map<string, number>();
[...SANS_800_CHARS].forEach((ch, i) => SANS_800.set(ch, SANS_800_WIDTHS[i] / 1000));

/** "normal" line-height of each font (ascent + descent / unitsPerEm). */
export const LINE_HEIGHT = { sans: 1.265, mono: 1.32 } as const;
/** Tighter line-height used when a label has to wrap. */
export const WRAP_LINE_HEIGHT = 1.12;

export type FitFont = "sans800" | "mono";

/** Width (px) of a string at fontSize. Unknown characters count wider than average, to be safe. */
export const textWidth = (text: string, fontSize: number, font: FitFont): number => {
  let em = 0;
  for (const ch of text.normalize("NFC")) {
    if (font === "mono") em += 0.6;
    else em += SANS_800.get(ch) ?? 0.72;
  }
  return em * fontSize;
};

/** Line count when word-wrapping within maxWidth (a word longer than a whole line counts as overflow). */
export const wrapLines = (text: string, fontSize: number, font: FitFont, maxWidth: number) => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const space = textWidth(" ", fontSize, font);
  let lines = words.length ? 1 : 0;
  let lineW = 0;
  let overflow = false;
  for (const w of words) {
    const ww = textWidth(w, fontSize, font);
    if (ww > maxWidth) overflow = true;
    if (lineW === 0) lineW = ww;
    else if (lineW + space + ww <= maxWidth) lineW += space + ww;
    else {
      lines += 1;
      lineW = ww;
    }
  }
  return { lines, overflow };
};

export type BoxTextFit = {
  labelSize: number;
  subSize: number;
  /** The label has to wrap (with reduced line-height). */
  labelWrap: boolean;
  /** Label size relative to the base size, 1 = no shrinking needed. */
  scale: number;
  /** Shrunk to the minimum and still doesn't fit (npm run check reports an error). */
  overflow: boolean;
};

/**
 * Pick font sizes for the label + subline to fit a width × height frame.
 * Label: keep the base size on one line → shrink gradually (down to 78%) still on one line →
 * wrap to at most two lines and keep shrinking (down to 55%).
 * The subline is sized separately: the largest size (not below 22px) that fits on one line, otherwise two lines.
 * A short label that already fits keeps the base size, so the look is unchanged.
 */
export const fitBoxText = (opts: {
  label: string;
  sub?: string;
  width: number;
  height: number;
  labelSize: number;
  subSize: number;
  gap?: number;
}): BoxTextFit => {
  const { label, sub, width, height, labelSize: L0, subSize: S0, gap = 4 } = opts;
  const subMin = Math.min(S0, 22);

  /** Subline size: one line if possible, otherwise two; maxSize caps it when it has to make room. */
  const fitSub = (maxSize: number) => {
    if (!sub) return { size: S0, h: 0, ok: true, lines: 0 };
    for (const maxLines of [1, 2]) {
      for (let size = maxSize; size >= subMin - 1e-9; size -= 1) {
        const w = wrapLines(sub, size, "mono", width);
        if (!w.overflow && w.lines <= maxLines) return { size, h: gap + w.lines * size * LINE_HEIGHT.mono, ok: true, lines: w.lines };
      }
    }
    return { size: subMin, h: gap + 2 * subMin * LINE_HEIGHT.mono, ok: false, lines: 2 };
  };

  const tryAt = (scale: number, maxLabelLines: number) => {
    const labelSize = L0 * scale;
    const lab = wrapLines(label, labelSize, "sans800", width);
    if (lab.overflow || lab.lines > maxLabelLines) return null;
    const labelWrap = lab.lines > 1;
    const labelH = lab.lines * labelSize * (labelWrap ? WRAP_LINE_HEIGHT : LINE_HEIGHT.sans);
    // Once the label has shrunk, keep the subline from growing too far past the label's scale.
    const s = fitSub(Math.min(S0, Math.max(subMin, S0 * (scale + 0.1))));
    if (!s.ok || labelH + s.h > height) return null;
    return { labelSize, subSize: s.size, labelWrap, scale, overflow: false };
  };

  for (let s = 1; s >= 0.78 - 1e-9; s -= 0.02) {
    const r = tryAt(s, 1);
    if (r) return r;
  }
  for (let s = 0.9; s >= 0.55 - 1e-9; s -= 0.02) {
    const r = tryAt(s, 2);
    if (r) return r;
  }
  return { labelSize: L0 * 0.55, subSize: subMin, labelWrap: true, scale: 0.55, overflow: true };
};

/**
 * Font sizes for one box of the diagram scene (Diagram). Boxes are border-box: boxW × boxH includes
 * the 4px border; boxes with an icon also subtract 28px padding on each side, the icon badge and a 26px gap.
 */
export const BOX_BORDER = 4;
export const BOX_PAD_X = 28;
export const BOX_ICON_GAP = 26;

export const boxTextFit = (opts: { label: string; sub?: string; icon: boolean; boxW: number; boxH: number }) => {
  const { label, sub, icon, boxW, boxH } = opts;
  const badge = Math.round(Math.min(96, boxH * 0.62));
  const textWidth = icon ? boxW - BOX_BORDER * 2 - BOX_PAD_X * 2 - badge - BOX_ICON_GAP : boxW - BOX_BORDER * 2 - 48;
  const fit = fitBoxText({
    label,
    sub,
    // Leave 3% headroom for estimation error (Vietnamese diacritics, kerning).
    width: textWidth * 0.97,
    height: boxH - BOX_BORDER * 2 - 6,
    labelSize: icon ? Math.min(48, boxH * 0.34) : Math.min(52, boxH * 0.38),
    subSize: Math.min(30, boxH * 0.22),
  });
  return { ...fit, badge, textWidth, lineHeight: WRAP_LINE_HEIGHT };
};

/**
 * Font sizes for a "grid" card's label and subline: the largest label size (48 → 30 px) that fits
 * in at most two lines, and a subline (26 → 20 px) in at most two lines. `overflow` = still too long.
 */
export const gridTextFit = (label: string, sub: string | undefined, cardW: number) => {
  const width = (cardW - BOX_BORDER * 2 - 44) * 0.97;
  let labelSize = 30;
  let overflow = true;
  for (let size = 48; size >= 30; size -= 2) {
    const w = wrapLines(label, size, "sans800", width);
    if (!w.overflow && w.lines <= (size > 40 ? 1 : 2)) {
      labelSize = size;
      overflow = false;
      break;
    }
  }
  let subSize = 20;
  if (sub) {
    for (let size = 26; size >= 20; size -= 1) {
      const w = wrapLines(sub, size, "mono", width);
      if (!w.overflow && w.lines <= 2) {
        subSize = size;
        break;
      }
      if (size === 20) overflow = true;
    }
  }
  return { labelSize, subSize, overflow };
};
