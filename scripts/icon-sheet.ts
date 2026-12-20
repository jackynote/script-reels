/**
 * Draws a reference sheet of every icon usable in script.json to docs/icons.svg
 * (GitHub renders this file directly in the README):
 *   npm run icons
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ICON_NAMES, ICONS } from "../src/icons.ts";

const COLS = 6;
const CELL_W = 200;
const CELL_H = 150;
const ICON = 56;
const PAD = 32;
const BG = "#0A0E13";
const PANEL = "#111820";
const BORDER = "#26323F";
const ACCENT = "#3DDC97";
const TEXT = "#E6EDF3";

const rows = Math.ceil(ICON_NAMES.length / COLS);
const width = PAD * 2 + COLS * CELL_W;
const height = PAD * 2 + 60 + rows * CELL_H;

const cells = ICON_NAMES.map((name, i) => {
  const x = PAD + (i % COLS) * CELL_W;
  const y = PAD + 60 + Math.floor(i / COLS) * CELL_H;
  const svg = renderToStaticMarkup(createElement(ICONS[name], { size: ICON, color: ACCENT, strokeWidth: 2 }));
  // Strip the outer <svg> tag, keep the inner strokes, and place them in a scaled-up 24×24 frame.
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const s = ICON / 24;
  const ix = x + (CELL_W - ICON) / 2;
  const iy = y + 18;
  return [
    `<rect x="${x + 8}" y="${y + 6}" width="${CELL_W - 16}" height="${CELL_H - 12}" rx="14" fill="${PANEL}" stroke="${BORDER}" stroke-width="2"/>`,
    `<g transform="translate(${ix} ${iy}) scale(${s})" fill="none" stroke="${ACCENT}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`,
    `<text x="${x + CELL_W / 2}" y="${y + CELL_H - 30}" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, monospace" font-size="17" fill="${TEXT}">${name}</text>`,
  ].join("");
}).join("\n");

const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="100%" height="100%" fill="${BG}"/>
<text x="${PAD + 8}" y="${PAD + 34}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="26" font-weight="700" fill="${TEXT}">Icon dùng được trong script.json (${ICON_NAMES.length}) · Lucide, ISC</text>
${cells}
</svg>
`;

mkdirSync("docs", { recursive: true });
writeFileSync("docs/icons.svg", out);
console.log(`docs/icons.svg: ${ICON_NAMES.length} icon`);
