/**
 * Draw docs/sticks.svg: every character, pose, face, held item, effect and prop of the "stick" scene.
 *
 *   npm run sticks
 *
 * Run it again after adding a pose or a prop. It uses the video's own drawing functions and writes SVG, so it needs no browser.
 */
import { writeFileSync } from "node:fs";
import { type Ctx, EFFECTS, FACE_NAMES, type FaceName, HOLDS, LOOKS, type Look, POSE_NAMES, type PoseName } from "../src/scenes/stick/figure.ts";
import { ITEM_ICONS, PROP_KINDS, PROP_STATES, type PropKind } from "../src/scenes/stick/props.ts";
import { type ActorSpec, drawActorsAndProps, FLOOR, type PropSpec } from "../src/scenes/stick/stage.ts";
import { resolveStyle } from "../src/styles/index.ts";

const colors = resolveStyle(undefined).colors;
const n = (v: number) => String(Math.round(v * 10) / 10);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

type M = [number, number, number, number, number, number];
interface State { m: M; alpha: number; clip: string | null; fillStyle: unknown; strokeStyle: unknown; lineWidth: number; lineCap: string; lineJoin: string }

/** Minimal canvas that writes SVG, with only the calls src/scenes/stick/ uses. */
class SvgCanvas {
  out: string[] = [];
  defs: string[] = [];
  private d = "";
  private last: [number, number] = [0, 0];
  private ids = 0;
  private s: State = { m: [1, 0, 0, 1, 0, 0], alpha: 1, clip: null, fillStyle: "#000", strokeStyle: "#000", lineWidth: 1, lineCap: "butt", lineJoin: "miter" };
  private stack: State[] = [];
  private readonly prefix: string;
  constructor(prefix: string) {
    this.prefix = prefix;
    for (const k of ["fillStyle", "strokeStyle", "lineWidth", "lineCap", "lineJoin"] as const)
      Object.defineProperty(this, k, { set: (v) => ((this.s as unknown as Record<string, unknown>)[k] = v), get: () => this.s[k] });
    Object.defineProperty(this, "globalAlpha", { set: (v) => (this.s.alpha = v), get: () => this.s.alpha });
  }
  save() { this.stack.push({ ...this.s, m: [...this.s.m] as M }); }
  restore() { this.s = this.stack.pop() ?? this.s; }
  private mul(b: M) {
    const a = this.s.m;
    this.s.m = [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  }
  translate(x: number, y: number) { this.mul([1, 0, 0, 1, x, y]); }
  scale(x: number, y: number) { this.mul([x, 0, 0, y, 0, 0]); }
  rotate(a: number) { this.mul([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0]); }
  beginPath() { this.d = ""; }
  closePath() { this.d += "Z"; }
  moveTo(x: number, y: number) { this.d += `M${n(x)} ${n(y)}`; this.last = [x, y]; }
  lineTo(x: number, y: number) { this.d += `${this.d ? "L" : "M"}${n(x)} ${n(y)}`; this.last = [x, y]; }
  quadraticCurveTo(a: number, b: number, x: number, y: number) { this.d += `Q${n(a)} ${n(b)} ${n(x)} ${n(y)}`; this.last = [x, y]; }
  ellipse(x: number, y: number, rx: number, ry: number, _r: number, from: number, to: number) {
    const span = Math.min(Math.abs(to - from), Math.PI * 2);
    const p = (a: number): [number, number] => [x + Math.cos(a) * rx, y + Math.sin(a) * ry];
    this.lineTo(...p(from));
    // Split into parts so a full circle can be drawn with A commands too.
    const parts = Math.max(1, Math.ceil(span / 2));
    for (let i = 1; i <= parts; i++) {
      const q = p(from + (span * i) / parts);
      this.d += `A${n(rx)} ${n(ry)} 0 0 1 ${n(q[0])} ${n(q[1])}`;
      this.last = q;
    }
  }
  arc(x: number, y: number, r: number, from: number, to: number) { this.ellipse(x, y, r, r, 0, from, to); }
  arcTo(x1: number, y1: number, x2: number, y2: number, r: number) {
    const [x0, y0] = this.last;
    const u = [x0 - x1, y0 - y1];
    const v = [x2 - x1, y2 - y1];
    const [lu, lv] = [Math.hypot(...u), Math.hypot(...v)];
    const cos = (u[0] * v[0] + u[1] * v[1]) / (lu * lv || 1);
    const half = Math.acos(Math.max(-1, Math.min(1, cos))) / 2;
    const cross = u[0] * v[1] - u[1] * v[0];
    if (!lu || !lv || Math.abs(cross) < 1e-3) return this.lineTo(x1, y1);
    const k = r / Math.tan(half);
    this.lineTo(x1 + (u[0] / lu) * k, y1 + (u[1] / lu) * k);
    const e: [number, number] = [x1 + (v[0] / lv) * k, y1 + (v[1] / lv) * k];
    this.d += `A${n(r)} ${n(r)} 0 0 ${cross < 0 ? 1 : 0} ${n(e[0])} ${n(e[1])}`;
    this.last = e;
  }
  rect(x: number, y: number, w: number, h: number) { this.d += `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`; }
  roundRect(x: number, y: number, w: number, h: number, r: number) {
    const a = `a${n(r)} ${n(r)} 0 0 1`;
    this.d += `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}${a} ${n(r)} ${n(r)}v${n(h - 2 * r)}${a} ${n(-r)} ${n(r)}h${n(2 * r - w)}${a} ${n(-r)} ${n(-r)}v${n(2 * r - h)}${a} ${n(r)} ${n(-r)}Z`;
  }
  private attrs() {
    const m = this.s.m.map((v) => String(Math.round(v * 1000) / 1000)).join(" ");
    return `${m === "1 0 0 1 0 0" ? "" : ` transform="matrix(${m})"`}${this.s.alpha < 1 ? ` opacity="${n(this.s.alpha)}"` : ""}`;
  }
  private put(el: string) { this.out.push(this.s.clip ? `<g clip-path="url(#${this.s.clip})">${el}</g>` : el); }
  private paint(v: unknown) { return typeof v === "string" ? v : `url(#${(v as { id: string }).id})`; }
  fill() { this.put(`<path d="${this.d}" fill="${this.paint(this.s.fillStyle)}"${this.attrs()}/>`); }
  stroke() {
    const { lineCap, lineJoin, lineWidth, strokeStyle } = this.s;
    this.put(`<path d="${this.d}" fill="none" stroke="${this.paint(strokeStyle)}" stroke-width="${n(lineWidth)}" stroke-linecap="${lineCap}" stroke-linejoin="${lineJoin}"${this.attrs()}/>`);
  }
  fillRect(x: number, y: number, w: number, h: number) { this.put(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${this.paint(this.s.fillStyle)}"${this.attrs()}/>`); }
  clip() {
    const id = `${this.prefix}c${this.ids++}`;
    this.defs.push(`<clipPath id="${id}"><path d="${this.d}"${this.attrs()}/></clipPath>`);
    this.s.clip = id;
  }
  createRadialGradient(_x0: number, _y0: number, _r0: number, x: number, y: number, r: number) {
    const id = `${this.prefix}g${this.ids++}`;
    const stops: string[] = [];
    this.defs.push("");
    const at = this.defs.length - 1;
    return { id, addColorStop: (o: number, c: string) => {
      stops.push(`<stop offset="${n(o)}" stop-color="${c}"/>`);
      this.defs[at] = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(x)}" cy="${n(y)}" r="${n(r)}">${stops.join("")}</radialGradient>`;
    } };
  }
}

interface Cell { name: string; actor?: Omit<ActorSpec, "x">; prop?: Omit<PropSpec, "x" | "y">; w: number; h: number; t: number; dy?: number; dx?: number; scale?: number }
/** Shifts poses that lean a lot back to the middle of the cell. */
const SHIFT: Partial<Record<PoseName, number>> = { "pull": 42, "fall": 16, "catch-breath": -22, "duck": 6, "reach": -16, "show-card": -16, "point": -10, "inspect": -8, "carry": 12 };
const person = (name: string, look: Look, pose: PoseName, face: FaceName, extra: object = {}, t = 1.05): Cell => ({ name, actor: { look, size: 440, steps: [{ at: 0, pose, face, ...extra }] }, w: 230, h: 330, t, scale: 0.46, dx: SHIFT[pose] });

/** "run" needs distance to move the legs; this pulls the figure back to the middle. */
const RUN = -10;
const POSE_FACE: Partial<Record<PoseName, FaceName>> = {
  "type": "focused", "press-enter": "confident", "panic": "shocked", "startle": "shocked", "inspect": "curious", "thumbs-up": "happy", "shrug": "curious",
  "hold-up": "worried", "tap-phone": "focused", "shake-phone": "annoyed", "pull": "straining", "fall": "dazed", "catch-breath": "worried", "check-watch": "annoyed",
  "cheer": "happy", "duck": "worried", "sneak": "sly", "carry": "sly", "reach": "focused", "doze": "asleep", "listen": "focused", "relief": "happy",
};
const POSE_HOLD: Partial<Record<PoseName, string>> = { "hold-up": "laptop", "tap-phone": "phone", "shake-phone": "phone", "show-card": "card", "carry": "sack" };
const poseCell = (p: PoseName, i: number) =>
  person(p, p === "carry" || p === "sneak" ? "villain" : LOOKS[[0, 1, 3][i % 3]], p, POSE_FACE[p] ?? "neutral", { hold: POSE_HOLD[p], ...(p === "run" ? { x: 640, move: 3 } : {}) }, p === "startle" || p === "cheer" ? 0.2 : p === "press-enter" ? 0.29 : 1.05);

/** Drawing size and sample text of each prop; `dy` centers it in the cell. */
const PROP_VIEW: Record<PropKind, { size: number; scale: number; dy?: number; lines?: string[] }> = {
  network: { size: 800, scale: 0.37, dy: -340 }, desk: { size: 440, scale: 0.68 }, gate: { size: 330, scale: 0.56 }, token: { size: 112, scale: 1, dy: -120 },
  bug: { size: 74, scale: 1.4, dy: -80 }, link: { size: 440, scale: 0.68, dy: -170 }, datacenter: { size: 800, scale: 0.3 }, clock: { size: 210, scale: 0.85, dy: -140, lines: ["8:05"] },
  toolbox: { size: 440, scale: 1.1 }, phone: { size: 620, scale: 0.36, dy: -330, lines: ["8:05"] }, board: { size: 460, scale: 0.6, dy: -200, lines: ["Line 1", "Line 2"] },
  bubble: { size: 380, scale: 0.72, dy: -170, lines: ["Hello!"] }, calendar: { size: 330, scale: 0.62, dy: -190, lines: ["MON", "TUE"] }, siren: { size: 120, scale: 0.9, dy: -70 },
  item: { size: 110, scale: 1, dy: -120 }, picture: { size: 420, scale: 0.55, dy: -225 }, window: { size: 460, scale: 0.6, dy: -210 },
};
/** States that look the same are drawn once. */
const SKIP = /^(hidden|pick-[134]|error-[134])$/;
const propCells: Cell[] = PROP_KINDS.flatMap((kind) =>
  PROP_STATES[kind].filter((s) => !SKIP.test(s)).map((state) => {
    const { size, scale, dy, lines } = PROP_VIEW[kind];
    return { name: `${kind} · ${state}`, prop: { kind, size, lines, steps: [{ at: 0, state }] }, w: 345, h: 330, t: 1.6, dy, scale };
  }),
);
const icons: Cell[] = ITEM_ICONS.map((icon) => ({ name: `item · icon: ${icon}`, prop: { kind: "item", size: 110, icon }, w: 345, h: 330, t: 1, dy: -120 }));

const SECTIONS: { title: string; cells: Cell[] }[] = [
  { title: 'Characters ("look")', cells: LOOKS.map((l) => person(l, l, "stand", "neutral")) },
  { title: 'Poses ("pose")', cells: POSE_NAMES.map(poseCell) },
  { title: 'Faces ("face")', cells: FACE_NAMES.map((f) => ({ ...person(f, "person", "stand", f), actor: { look: "person", size: 440, steps: [{ at: 0, face: f }] }, h: 250, dy: 232, scale: 1 })) },
  { title: 'Held items ("hold")', cells: HOLDS.map((h) => person(h, "engineer", h === "laptop" ? "hold-up" : h === "sack" ? "carry" : "show-card", "neutral", { hold: h })) },
  { title: 'Effects ("effect")', cells: EFFECTS.map((e) => person(e, "person", e === "burst" ? "startle" : "stand", "shocked", { effect: e }, e === "burst" ? 0.12 : 1.05)) },
  { title: 'Props ("kind" · "state")', cells: [...propCells, ...icons] },
];

const WIDTH = 1440;
const body: string[] = [];
const defs: string[] = [];
let y = 30;
SECTIONS.forEach(({ title, cells }, si) => {
  body.push(`<text x="30" y="${y + 40}" font-size="34" font-weight="700" fill="${colors.accent}">${esc(title)}</text>`);
  y += 66;
  const { w, h } = cells[0];
  const cols = Math.floor((WIDTH - 60) / w);
  cells.forEach((cell, i) => {
    const [x, top] = [30 + (i % cols) * w, y + Math.floor(i / cols) * h];
    const c = new SvgCanvas(`s${si}_${i}`);
    const cx = 540;
    const at = FLOOR + (cell.dy ?? 0);
    const labels = drawActorsAndProps(c as unknown as Ctx, {
      t: cell.t, colors, find: () => null,
      stage: { actors: cell.actor ? [{ ...cell.actor, x: cx }] : [], props: cell.prop ? [{ ...cell.prop, x: cell.prop.kind === "datacenter" ? cx - 70 : cx, y: at }] : [] },
    });
    const shift = cell.actor ? cell.dy ?? 0 : 0;
    const k = cell.scale ?? 1;
    const clip = `cell${si}_${i}`;
    defs.push(`<clipPath id="${clip}"><rect x="${x + 5}" y="${top + 5}" width="${w - 10}" height="${h - 50}" rx="14"/></clipPath>`, ...c.defs);
    const text = labels.map((l) => `<text x="${n(l.x)}" y="${n(l.y + l.size * 0.35)}" font-size="${l.size}" font-weight="700" text-anchor="middle" fill="${l.color}" opacity="${n(l.alpha)}">${esc(l.text)}</text>`).join("");
    // Pull a running figure back to the middle of the cell.
    const run = cell.name === "run" ? RUN : 0;
    body.push(
      `<rect x="${x + 5}" y="${top + 5}" width="${w - 10}" height="${h - 50}" rx="14" fill="${colors.bg}" stroke="${colors.panelBorder}" stroke-width="2"/>`,
      `<g clip-path="url(#${clip})"><g transform="translate(${n(x + w / 2 + run + (cell.dx ?? 0))} ${n(top + h - 62 + shift)}) scale(${k}) translate(${-cx} ${-FLOOR})">${c.out.join("")}${text}</g></g>`,
      `<text x="${x + w / 2}" y="${top + h - 17}" font-size="20" text-anchor="middle" fill="${colors.text}">${esc(cell.name)}</text>`,
    );
  });
  y += Math.ceil(cells.length / cols) * h + 24;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${y}" width="${WIDTH}" height="${y}" font-family="'JetBrains Mono', ui-monospace, monospace"><defs>${defs.join("")}</defs><rect width="100%" height="100%" fill="#050709"/>${body.join("\n")}</svg>\n`;
writeFileSync("docs/sticks.svg", svg);
console.log(`Saved docs/sticks.svg (${Math.round(svg.length / 1024)} KB)`);
