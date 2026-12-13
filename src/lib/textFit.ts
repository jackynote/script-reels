/**
 * Ước lượng độ rộng chữ và chọn cỡ chữ cho nội dung hộp có chiều cao cố định (cảnh sơ đồ),
 * để nhãn dài không tràn ra khỏi khung. Không phụ thuộc Remotion: npm run check dùng chung.
 */

/**
 * Độ rộng ký tự của Be Vietnam Pro ExtraBold (800), đơn vị 1/1000 em, đọc từ hmtx của
 * public/fonts/BeVietnamPro-ExtraBold.ttf. Ký tự thứ i trong SANS_800_CHARS có độ rộng SANS_800_WIDTHS[i].
 */
const SANS_800_CHARS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝàáâãèéêìíòóôõùúýĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ";
const SANS_800_WIDTHS = [230,361,416,858,651,878,770,237,458,458,519,666,361,606,352,553,708,446,669,687,723,689,706,599,679,706,352,361,579,761,579,637,1023,780,721,781,758,649,647,793,740,301,499,728,650,900,754,829,690,828,726,677,698,742,758,1074,786,736,669,519,546,519,629,747,317,663,673,635,673,624,416,665,617,306,310,613,299,897,607,663,673,673,441,546,441,596,600,888,624,601,527,498,443,498,498,780,780,780,780,651,651,651,305,305,829,829,829,829,746,746,736,667,667,667,667,621,621,621,311,311,660,660,660,660,605,605,601,780,667,783,692,305,311,746,605,829,678,746,598,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,780,667,651,621,651,621,651,621,651,621,651,621,651,621,651,621,651,621,305,311,305,311,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,660,829,650,829,660,746,605,746,605,746,605,746,605,746,605,746,605,746,605,736,601,736,601,736,601,736,601];
const SANS_800 = new Map<string, number>();
[...SANS_800_CHARS].forEach((ch, i) => SANS_800.set(ch, SANS_800_WIDTHS[i] / 1000));

/** Line-height "normal" của từng font (ascent + descent / unitsPerEm). */
export const LINE_HEIGHT = { sans: 1.265, mono: 1.32 } as const;
/** Line-height khi nhãn phải xuống dòng, cho gọn. */
export const WRAP_LINE_HEIGHT = 1.12;

export type FitFont = "sans800" | "mono";

/** Độ rộng (px) của chuỗi ở cỡ chữ fontSize. Ký tự lạ tính rộng hơn trung bình cho an toàn. */
export const textWidth = (text: string, fontSize: number, font: FitFont): number => {
  let em = 0;
  for (const ch of text.normalize("NFC")) {
    if (font === "mono") em += 0.6;
    else em += SANS_800.get(ch) ?? 0.72;
  }
  return em * fontSize;
};

/** Số dòng khi ngắt theo từ trong độ rộng maxWidth (từ dài hơn cả dòng tính là tràn). */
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
  /** Nhãn phải xuống dòng (đã giảm line-height). */
  labelWrap: boolean;
  /** Cỡ nhãn so với cỡ chuẩn, 1 = không phải thu nhỏ. */
  scale: number;
  /** Đã thu nhỏ tới mức tối thiểu mà vẫn không vừa (npm run check báo lỗi). */
  overflow: boolean;
};

/**
 * Chọn cỡ chữ cho nhãn + dòng phụ để vừa khung width × height.
 * Nhãn: giữ cỡ chuẩn trên một dòng → thu nhỏ dần (tới 78%) vẫn một dòng →
 * xuống tối đa hai dòng và thu nhỏ tiếp (tới 55%).
 * Dòng phụ chọn riêng: cỡ lớn nhất (không dưới 22px) vừa một dòng, không thì hai dòng.
 * Nhãn ngắn vừa sẵn thì trả nguyên cỡ chuẩn, giao diện không đổi.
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

  /** Cỡ dòng phụ: một dòng nếu được, không thì hai dòng; maxSize giới hạn khi cần nhường chỗ. */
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
    // Dòng phụ không to hơn tỉ lệ của nhãn quá nhiều khi nhãn đã phải thu nhỏ.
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
 * Cỡ chữ cho một hộp của cảnh sơ đồ (Diagram). Hộp là border-box: boxW × boxH đã gồm
 * viền 4px; hộp có icon còn trừ padding 28px hai bên, ô icon (badge) và khoảng cách 26px.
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
    // Chừa 3% cho sai số ước lượng (dấu tiếng Việt, kerning).
    width: textWidth * 0.97,
    height: boxH - BOX_BORDER * 2 - 6,
    labelSize: icon ? Math.min(48, boxH * 0.34) : Math.min(52, boxH * 0.38),
    subSize: Math.min(30, boxH * 0.22),
  });
  return { ...fit, badge, textWidth, lineHeight: WRAP_LINE_HEIGHT };
};
