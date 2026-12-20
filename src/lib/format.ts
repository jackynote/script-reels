/** English number format: comma as thousands separator, dot as decimal separator. */
export const formatFull = (n: number): string =>
  Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** 440000000 -> "440 million", 1200000000 -> "1.2 billion". */
export const formatCompact = (n: number): string => {
  const units: [number, string][] = [
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ];
  for (const [v, name] of units) {
    if (Math.abs(n) >= v) {
      const x = n / v;
      const s = x >= 100 ? Math.round(x).toString() : (Math.round(x * 10) / 10).toString();
      return `${s} ${name}`;
    }
  }
  return Math.round(n).toString();
};
