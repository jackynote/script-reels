/** Định dạng số kiểu Việt Nam: dấu chấm phân cách nghìn, dấu phẩy thập phân. */
export const formatFull = (n: number): string =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** 440000000 -> "440 triệu", 1200000000 -> "1,2 tỷ". */
export const formatCompact = (n: number): string => {
  const units: [number, string][] = [
    [1e9, "tỷ"],
    [1e6, "triệu"],
    [1e3, "nghìn"],
  ];
  for (const [v, name] of units) {
    if (Math.abs(n) >= v) {
      const x = n / v;
      const s = x >= 100 ? Math.round(x).toString() : (Math.round(x * 10) / 10).toString();
      return `${s.replace(".", ",")} ${name}`;
    }
  }
  return Math.round(n).toString();
};
