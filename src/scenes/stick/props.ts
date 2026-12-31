/** Props on the stick figure stage. Each kind is a pure function: it takes a computed state and draws it on the canvas. */
import { box, clamp, type Ctx, drawLaptop, drawToolbox, line, mix, mixHex, outBack, type Pt, rgba, smooth, type StickColors, TAU } from "./figure.ts";

export const PROP_KINDS = ["network", "desk", "gate", "token", "bug", "link", "datacenter", "clock", "toolbox", "phone", "board", "bubble", "calendar", "siren", "item", "picture", "window"] as const;
/**
 * network: connected data centers · desk: standing desk with a laptop · gate: a checkpoint · token: a command on the move
 * bug: a bug · link: a remote connection that is cut · datacenter: a building with a locked door · clock: wall clock · toolbox: toolbox on the floor
 * phone: a large phone (lock-screen shows the time from `lines`) · board: up to 4 lines of text, one can be picked · bubble: speech bubble · calendar: a page flipping from line 1 to line 2
 * siren: alarm light · item: something small (key, photo, note, coin, message) · picture: a photo with data hidden in its pixels · window: a view of the city at night
 */
export type PropKind = (typeof PROP_KINDS)[number];

export const ITEM_ICONS = ["key", "photo", "note", "coin", "message"] as const;
export type ItemIcon = (typeof ITEM_ICONS)[number];

export interface StickLabel {
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
  alpha: number;
}

/** The current step's state and the seconds since it started. */
export interface PropState {
  x: number;
  y: number;
  size: number;
  state: string;
  prev: string;
  /** Seconds since the switch to `state`. */
  u: number;
  /** Locks opened so far (datacenter). */
  locks: number;
  /** Whether it is moving, so the bug knows when to wiggle its legs. */
  moving: number;
  /** Direction of travel (rad), so the bug faces the way it crawls. */
  heading: number;
  label?: string;
  lines?: readonly string[];
  icon?: ItemIcon;
  /** desk: turn the laptop screen towards someone standing on the right. */
  flip?: boolean;
  t: number;
}
type Draw = (c: Ctx, p: PropState, col: StickColors, labels: StickLabel[]) => void;

/** Valid states of each prop; the first is the default. Used by npm run check. */
export const PROP_STATES: Record<PropKind, readonly string[]> = {
  network: ["running", "cut"],
  desk: ["running", "error"],
  gate: ["closed", "open"],
  token: ["hidden", "shown", "error"],
  bug: ["shown", "hidden"],
  link: ["cut"],
  datacenter: ["locked", "open", "dark"],
  clock: ["still", "running", "midnight"],
  toolbox: ["hidden", "shown"],
  phone: ["video", "alert", "infected", "lock-screen"],
  board: ["shown", "hidden", "pick-1", "pick-2", "pick-3", "pick-4", "error-1", "error-2", "error-3", "error-4"],
  bubble: ["hidden", "shown", "error"],
  calendar: ["before", "after"],
  siren: ["off", "on"],
  item: ["shown", "hidden"],
  picture: ["plain", "revealed"],
  window: ["night", "fireworks"],
};

const dot = (c: Ctx, x: number, y: number, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, TAU);
  c.fill();
};
const glow = (c: Ctx, x: number, y: number, r: number, color: string, a: number) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(1, rgba(color, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};

/* Data center grid: coordinates relative to the width `size`, origin in the center. */
const RACKS: readonly Pt[] = [[-0.38, -0.13], [0.0, -0.19], [0.38, -0.13], [-0.2, 0.15], [0.2, 0.15]];
const CABLES: readonly (readonly [number, number])[] = [[4, 1], [4, 2], [4, 3], [1, 2], [1, 3], [0, 1], [0, 3]];
const cablePoint = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k) + Math.sin(k * Math.PI) * 26];

const network: Draw = (c, p, col, labels) => {
  const at = RACKS.map(([x, y]) => [p.x + x * p.size, p.y + y * p.size] as Pt);
  const cut = p.state === "cut";
  /** Cable i snaps 0.09 s after the previous one, so the failure visibly spreads. */
  const cutAt = (i: number) => (cut ? p.u - i * 0.09 : -1);
  CABLES.forEach(([a, b], i) => {
    const q = cutAt(i);
    const [A, B] = [at[a], at[b]];
    const seg = (from: number, to: number, drop: number, color: string, w: number) => {
      const pts: Pt[] = [];
      for (let k = 0; k <= 14; k++) {
        const s = mix(from, to, k / 14);
        const [x, y] = cablePoint(A, B, s);
        // The loose end drops, swings, then settles.
        const free = from === 0 ? s / to : (1 - s) / (1 - from);
        const sway = Math.exp(-Math.max(q, 0) * 2.2) * Math.sin(q * 11 + i);
        // The bottom horizontal cable drops less so it stays off the label.
        // The stub going up from a lower rack barely moves.
        const up = from === 0 ? B[1] < A[1] - 40 : A[1] < B[1] - 40;
        const fall = (up ? 6 : Math.abs(A[1] - B[1]) < 40 && A[1] > p.y ? 18 : 62) + (up ? 4 : 16) * sway;
        pts.push([x + drop * free * free * 14 * sway, y + drop * free * free * fall]);
      }
      line(c, pts, w, color);
    };
    if (q < 0) {
      seg(0, 1, 0, col.bg, 22);
      seg(0, 1, 0, mixHex(col.accent, col.bg, 0.42), 9);
      for (let k = 0; k < 2; k++) {
        const s = (p.t * 0.75 + k / 2 + i * 0.23) % 1;
        const [x, y] = cablePoint(A, B, s);
        glow(c, x, y, 26, col.accent, 0.5);
        dot(c, x, y, 8.5, mixHex(col.accent, col.text, 0.35));
      }
      return;
    }
    const drop = outBack(clamp(q / 0.35), 1.2);
    const color = mixHex(col.error, col.panelBorder, clamp((q - 0.5) / 1.4) * 0.45);
    seg(0, 0.4, drop, color, 9);
    seg(0.6, 1, drop, color, 9);
    if (q < 0.45) {
      const [x, y] = cablePoint(A, B, 0.5);
      const k = q / 0.45;
      glow(c, x, y, 95 * (1 - k * 0.4), col.error, 0.75 * (1 - k));
      for (let s = 0; s < 7; s++) {
        const an = (s / 7) * TAU + i;
        const r0 = 14 + 70 * k;
        line(c, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0 + 40 * k * k], [x + Math.cos(an) * (r0 + 24 * (1 - k)), y + Math.sin(an) * (r0 + 24 * (1 - k)) + 40 * k * k]], 6, rgba(mixHex(col.error, col.text, 0.5), 1 - k));
      }
    }
  });
  at.forEach(([x, y], i) => {
    const dead = cut ? clamp((p.u - 0.12 * i - 0.1) / 0.2) : 0;
    rack(c, x, y, 118, col, dead, p.t + i * 0.7);
  });
  if (p.label) labels.push({ text: p.label, x: p.x, y: p.y + 0.15 * p.size + 88, size: 34, color: cut && p.u > 0.2 ? col.error : col.muted, alpha: 1 });
};

/** Small server rack with blinking lights; dead = 1 turns them red. */
const rack = (c: Ctx, x: number, y: number, h: number, col: StickColors, dead: number, t: number) => {
  const w = h * 0.86;
  if (dead < 1) glow(c, x, y, h * 1.05, col.accent, 0.2 * (1 - dead));
  box(c, x - w / 2, y - h / 2, w, h, 14, mixHex(col.panel, col.panelBorder, 0.35), col.bg, 16);
  box(c, x - w / 2, y - h / 2, w, h, 14, mixHex(col.panel, col.panelBorder, 0.35), dead > 0.5 ? col.error : mixHex(col.accent, col.bg, 0.25), 6);
  for (let r = 0; r < 3; r++) {
    const ry = y - h * 0.29 + r * h * 0.29;
    box(c, x - w * 0.36, ry - h * 0.09, w * 0.72, h * 0.18, 6, col.bg);
    const on = Math.sin(t * (5 + r * 2.1) + r * 2) > -0.4;
    dot(c, x + w * 0.24, ry, h * 0.042, dead > 0.5 ? (r === 1 ? col.error : mixHex(col.error, col.bg, 0.6)) : on ? col.accent : mixHex(col.accent, col.bg, 0.65));
    box(c, x - w * 0.28, ry - h * 0.018, w * 0.34, h * 0.036, 3, mixHex(col.muted, col.bg, 0.35 + 0.35 * dead));
  }
};

const desk: Draw = (c, p, col) => {
  const H = p.size;
  const top = p.y - 0.5 * H;
  const w = 0.42 * H;
  const bad = p.state === "error";
  const wood = mixHex(col.muted, col.bg, 0.3);
  line(c, [[p.x - w * 0.3, top], [p.x - w * 0.3, p.y - 4]], 0.026 * H, wood);
  line(c, [[p.x + w * 0.34, top], [p.x + w * 0.34, p.y - 4]], 0.026 * H, wood);
  box(c, p.x - w / 2, top - 0.02 * H, w, 0.045 * H, 0.015 * H, wood, col.bg, 5);
  const flash = bad ? 0.6 + 0.4 * Math.sin(p.t * 14) : 1;
  const dir = p.flip ? -1 : 1;
  drawLaptop(c, p.x + dir * 0.02 * H, top - 0.032 * H, H, dir, col, bad ? mixHex(col.bg, col.error, flash) : mixHex(col.accent, col.bg, 0.25));
};

const token: Draw = (c, p, col) => {
  if (p.state === "hidden") return;
  const appear = p.prev === "hidden" ? outBack(clamp(p.u / 0.22), 2) : 1;
  const bad = p.state === "error";
  const color = bad ? col.error : col.accent;
  const s = p.size * appear;
  c.save();
  c.translate(p.x, p.y + 6 * Math.sin(p.t * 6) * (1 - p.moving));
  glow(c, 0, 0, s * 1.25, color, 0.4);
  box(c, -s / 2, -s * 0.37, s, s * 0.74, s * 0.15, col.bg, color, s * 0.075);
  // The ">_" prompt
  line(c, [[-s * 0.24, -s * 0.15], [-s * 0.07, 0], [-s * 0.24, s * 0.15]], s * 0.085, color);
  line(c, [[s * 0.03, s * 0.15], [s * 0.24, s * 0.15]], s * 0.085, color);
  c.restore();
};

/** Checkpoint: a frame with lights and a shutter that lifts. Origin at the middle of its base. */
const gate: Draw = (c, p, col, labels) => {
  const w = p.size * 0.62;
  const h = p.size;
  const open = p.state === "open" ? outBack(clamp(p.u / 0.35), 0.8) : p.prev === "open" ? 1 - smooth(clamp(p.u / 0.35)) : 0;
  const frame = mixHex(col.muted, col.bg, 0.25);
  const x0 = p.x - w / 2;
  const top = p.y - h;
  box(c, x0, top, w, h, 14, col.bg);
  c.save();
  c.beginPath();
  c.rect(x0, top, w, h);
  c.clip();
  if (open > 0) glow(c, p.x, p.y - h / 2, h * 0.7, col.accent, 0.28 * open);
  const sy = top - open * (h - 20);
  box(c, x0 + 6, sy, w - 12, h, 0, mixHex(col.panel, col.panelBorder, 0.7));
  for (let k = 0; k < 7; k++) line(c, [[x0 - 20, sy + 40 + k * 46], [x0 + w + 20, sy + 40 + k * 46 - 46]], 15, mixHex(col.muted, col.bg, 0.45));
  c.restore();
  box(c, x0, top, w, h, 14, null, frame, 14);
  // Light box on top
  box(c, x0 - 8, top - 66, w + 16, 66, 16, mixHex(col.panel, col.panelBorder, 0.4), frame, 8);
  dot(c, p.x - 34, top - 33, 17, open > 0.5 ? mixHex(col.error, col.bg, 0.72) : col.error);
  dot(c, p.x + 34, top - 33, 17, open > 0.5 ? col.accent : mixHex(col.accent, col.bg, 0.72));
  if (open > 0.5) glow(c, p.x + 34, top - 33, 48, col.accent, 0.5);
  if (p.label) labels.push({ text: p.label, x: p.x, y: top - 98, size: 34, color: col.muted, alpha: 1 });
};

const bug: Draw = (c, p, col) => {
  if (p.state === "hidden") return;
  const s = p.size;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.heading + 0.12 * Math.sin(p.t * 9) * (0.4 + p.moving));
  for (const e of [-1, 1])
    for (let k = -1; k <= 1; k++) {
      const wig = Math.sin(p.t * 26 + k * 2 + e) * 0.12 * s * (0.25 + p.moving);
      line(c, [[k * 0.22 * s, 0], [k * 0.34 * s + wig * 0.5, e * 0.3 * s], [k * 0.4 * s + wig, e * 0.5 * s]], 0.075 * s, col.error);
    }
  c.beginPath();
  c.ellipse(-0.04 * s, 0, 0.42 * s, 0.3 * s, 0, 0, TAU);
  c.fillStyle = col.error;
  c.fill();
  c.strokeStyle = col.bg;
  c.lineWidth = 0.07 * s;
  c.stroke();
  line(c, [[-0.42 * s, 0], [0.28 * s, 0]], 0.05 * s, col.bg);
  dot(c, 0.42 * s, 0, 0.17 * s, mixHex(col.error, col.bg, 0.35));
  for (const e of [-1, 1]) {
    line(c, [[0.5 * s, e * 0.06 * s], [0.72 * s, e * 0.24 * s]], 0.05 * s, col.error);
    dot(c, -0.14 * s, e * 0.14 * s, 0.055 * s, col.bg);
  }
  c.restore();
};

/** A remote connection cut halfway: packets run up to the break and vanish. `size` = width. */
const link: Draw = (c, p, col) => {
  const a: Pt = [p.x - p.size / 2, p.y + p.size * 0.16];
  const b: Pt = [p.x + p.size / 2, p.y - p.size * 0.08];
  const at = (k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * p.size * 0.16];
  const cut = 0.52;
  for (let k = 0; k < 24; k++) {
    const s = (k + 0.25) / 24;
    if (Math.abs(s - cut) < 0.1) continue;
    line(c, [at(s), at(s + 0.018)], 11, s < cut ? mixHex(col.muted, col.bg, 0.15) : mixHex(col.muted, col.bg, 0.6));
  }
  const hit = (p.t * 0.95) % 1;
  if (hit < 0.62) {
    const [x, y] = at((hit / 0.62) * (cut - 0.09));
    glow(c, x, y, 42, col.accent, 0.6);
    dot(c, x, y, 14, col.accent);
  }
  const boom = clamp((hit - 0.62) / 0.3);
  const [x, y] = at(cut);
  const s = 34 * (1 + 0.35 * Math.sin(boom * Math.PI));
  if (hit > 0.62) glow(c, x, y, 130, col.error, 0.6 * (1 - boom));
  for (const [w, color] of [[36, col.bg], [17, col.error]] as const) {
    line(c, [[x - s, y - s], [x + s, y + s]], w, color);
    line(c, [[x + s, y - s], [x - s, y + s]], w, color);
  }
};

/** Data center building. `x` is the middle of the door, `y` the floor, `size` the building's height. */
const datacenter: Draw = (c, p, col, labels) => {
  const h = p.size;
  const w = h * 0.86;
  const x0 = p.x - w * 0.4;
  const y0 = p.y - h;
  const wall = mixHex(col.panel, col.panelBorder, 0.45);
  const edge = mixHex(col.muted, col.bg, 0.35);
  const dark = p.state === "dark";
  box(c, x0, y0, w, h, 16, wall, edge, h * 0.012);
  // Rows of rack windows, red while the network is down
  const cols = 5;
  for (let r = 0; r < 2; r++)
    for (let k = 0; k < cols; k++) {
      const wx = x0 + w * (0.08 + k * 0.175);
      const wy = y0 + h * (0.17 + r * 0.125);
      box(c, wx, wy, w * 0.135, h * 0.085, 7, col.bg);
      for (let d = 0; d < 3; d++) {
        const on = Math.sin(p.t * (2.2 + d) + k * 2 + r * 3 + d) > -0.1;
        dot(c, wx + w * (0.03 + d * 0.037), wy + h * 0.042, h * 0.0095, mixHex(col.error, col.bg, on ? 0.05 : 0.6));
      }
    }
  const dw = h * 0.34;
  const dh = h * 0.51;
  const dx = p.x - dw / 2;
  const dy = p.y - dh;
  const open = p.state === "open" ? smooth(clamp(p.u / 0.3)) : 0;
  // Inside: a corridor of racks
  box(c, dx, dy, dw, dh, 8, mixHex(col.bg, col.accent, 0.16 * open));
  if (open > 0) {
    c.save();
    c.beginPath();
    c.rect(dx, dy, dw, dh);
    c.clip();
    glow(c, p.x, p.y - dh * 0.45, dh * 0.85, col.accent, 0.5 * open);
    for (const e of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const rx = p.x + e * dw * (0.44 - k * 0.12);
        const rh = dh * (0.86 - k * 0.17);
        const ry = p.y - dh * 0.03 - k * dh * 0.045 - rh;
        const rw = dw * (0.15 - k * 0.025);
        box(c, rx - rw / 2, ry, rw, rh, 4, mixHex(col.bg, col.accent, 0.1), mixHex(col.accent, col.bg, 0.4), 4);
        for (let d = 0; d < 5; d++) dot(c, rx, ry + rh * (0.14 + d * 0.18), dw * 0.014, Math.sin(p.t * 6 + d + k) > 0 ? col.accent : mixHex(col.accent, col.bg, 0.5));
      }
    c.restore();
    // Light spilling onto the floor
    c.beginPath();
    c.moveTo(dx, p.y);
    c.lineTo(dx + dw, p.y);
    c.lineTo(dx + dw * 0.8, p.y + h * 0.045);
    c.lineTo(dx - dw * 0.5, p.y + h * 0.045);
    c.closePath();
    c.fillStyle = rgba(col.accent, 0.22 * open);
    c.fill();
  }
  box(c, dx, dy, dw, dh, 8, null, edge, h * 0.02);
  // The door swings on its right-hand hinge
  const k = 1 - 0.86 * open;
  const lw = dw * k;
  const lx = dx + dw - lw;
  const skew = open * dh * 0.05;
  c.beginPath();
  c.moveTo(lx, dy - skew);
  c.lineTo(dx + dw, dy);
  c.lineTo(dx + dw, p.y);
  c.lineTo(lx, p.y + skew);
  c.closePath();
  const steel = mixHex(col.muted, col.bg, dark ? 0.62 : 0.5);
  c.fillStyle = steel;
  c.fill();
  c.strokeStyle = col.bg;
  c.lineWidth = h * 0.008;
  c.stroke();
  if (open < 0.4) {
    c.save();
    c.translate(lx, 0);
    c.scale(k, 1);
    box(c, dw * 0.1, dy + dh * 0.06, dw * 0.8, dh * 0.88, 8, null, mixHex(steel, col.bg, 0.35), h * 0.007);
    // Handle
    box(c, dw * 0.1, dy + dh * 0.5, dw * 0.075, dh * 0.24, dw * 0.03, col.text, col.bg, h * 0.006);
    // Three locks
    for (let i = 0; i < 3; i++) lock(c, dw * 0.56, dy + dh * (0.2 + i * 0.27), dw * 0.23, i < p.locks, i === p.locks - 1 ? p.u : 9, col);
    c.restore();
  }
  // A small, distant building gets its own ground line, and its label goes below where there is room.
  const far = h < 500;
  if (far) line(c, [[x0 - 24, p.y + 3], [x0 + w + 24, p.y + 3]], 6, edge);
  if (p.label) labels.push(far
    ? { text: p.label, x: x0 + w / 2, y: p.y + 36, size: 32, color: col.muted, alpha: 1 }
    : { text: p.label, x: x0 + w / 2, y: y0 + h * 0.085, size: Math.round(h * 0.055), color: col.text, alpha: 1 });
};

const lock = (c: Ctx, x: number, y: number, s: number, open: boolean, u: number, col: StickColors) => {
  const color = open ? col.accent : col.error;
  const pop = open ? 1 + 0.3 * Math.sin(clamp(u / 0.25) * Math.PI) : 1;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  if (open && u < 0.4) glow(c, 0, 0, s * 1.6, col.accent, 0.6 * (1 - u / 0.4));
  const lift = open ? s * 0.16 : 0;
  c.beginPath();
  c.arc(0, -s * 0.18 - lift, s * 0.27, Math.PI, TAU);
  if (!open) c.lineTo(s * 0.27, 0);
  c.moveTo(-s * 0.27, -s * 0.18 - lift);
  c.lineTo(-s * 0.27, 0);
  c.strokeStyle = color;
  c.lineWidth = s * 0.13;
  c.lineCap = "round";
  c.stroke();
  box(c, -s * 0.42, -s * 0.12, s * 0.84, s * 0.62, s * 0.12, color, col.bg, s * 0.06);
  dot(c, 0, s * 0.13, s * 0.09, col.bg);
  line(c, [[0, s * 0.13], [0, s * 0.3]], s * 0.08, col.bg);
  c.restore();
};

const clock: Draw = (c, p, col) => {
  const r = p.size / 2;
  const run = p.state === "running";
  // The hands spin to show time passing, not a specific number of hours.
  // "midnight": the minute hand goes from 23:45 to exactly 0:00 in 2.4 seconds, then stops.
  const night = p.state === "midnight";
  const hours = night ? 0.25 * clamp(p.u / 2.4) : run ? 2.6 * smooth(clamp(p.u / 3)) : 0;
  // The time shown when still comes from `lines` ("8:05"), 10:40 if not given.
  const [hh, mm] = (p.lines?.[0] ?? "10:40").split(":").map(Number);
  const h0 = night ? 11.75 : hh + mm / 60;
  c.beginPath();
  c.arc(p.x, p.y, r, 0, TAU);
  c.fillStyle = col.bg;
  c.fill();
  c.strokeStyle = mixHex(col.muted, col.bg, 0.15);
  c.lineWidth = r * 0.12;
  c.stroke();
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    line(c, [[p.x + Math.cos(a) * r * 0.72, p.y + Math.sin(a) * r * 0.72], [p.x + Math.cos(a) * r * 0.8, p.y + Math.sin(a) * r * 0.8]], r * (k % 3 ? 0.04 : 0.08), col.muted);
  }
  const hand = (turns: number, len: number, w: number, color: string) => {
    const a = -Math.PI / 2 + turns * TAU;
    line(c, [[p.x, p.y], [p.x + Math.cos(a) * r * len, p.y + Math.sin(a) * r * len]], r * w, color);
  };
  hand((h0 + hours) / 12, 0.46, 0.12, col.text);
  hand(h0 + hours, 0.66, 0.08, col.text);
  dot(c, p.x, p.y, r * 0.09, col.accent);
};

const toolbox: Draw = (c, p, col) => {
  if (p.state === "hidden") return;
  drawToolbox(c, p.x, p.y, p.size, col);
};

/** Large phone, (x, y) is the center, `size` the height. */
const phone: Draw = (c, p, col, labels) => {
  const h = p.size;
  const w = h * 0.52;
  const alarm = p.state === "alert";
  const sick = p.state === "infected";
  const shake = alarm ? Math.sin(p.t * 46) * 0.012 * h * (Math.sin(p.t * 5) > -0.2 ? 1 : 0) : 0;
  c.save();
  c.translate(p.x + shake, p.y);
  c.rotate(shake * 0.004);
  if (alarm)
    for (let k = 0; k < 2; k++) {
      const q = (p.t * 0.9 + k / 2) % 1;
      const g = 0.02 * h + q * 0.045 * h; // stay clear of the label above
      box(c, -w / 2 - g, -h / 2 - g, w + g * 2, h + g * 2, 0.1 * h + g, null, rgba(col.error, 0.55 * (1 - q)), 0.014 * h);
    }
  else glow(c, 0, 0, h * 0.72, sick ? col.error : col.accent2, 0.2);
  box(c, -w / 2, -h / 2, w, h, 0.085 * h, mixHex(col.panel, col.panelBorder, 0.5), col.text, 0.016 * h);
  const [sx, sy, sw, sh] = [-w / 2 + 0.035 * h, -h / 2 + 0.035 * h, w - 0.07 * h, h - 0.07 * h];
  c.save();
  c.beginPath();
  c.roundRect(sx, sy, sw, sh, 0.055 * h);
  c.clip();
  box(c, sx, sy, sw, sh, 0, alarm ? mixHex(col.error, col.bg, 0.6 + 0.12 * Math.sin(p.t * 10)) : mixHex(col.accent2, col.bg, sick ? 0.5 : 0.3));
  if (p.state === "lock-screen") {
    // Lock screen: the time (first line of text) and a small notification
    box(c, sx + sw * 0.12, sh * 0.12, sw * 0.76, 0.1 * h, 0.025 * h, rgba(col.text, 0.16));
    if (p.lines?.[0]) labels.push({ text: p.lines[0], x: p.x, y: p.y - 0.16 * h, size: Math.round(0.115 * h), color: col.text, alpha: 1 });
  } else if (!alarm) {
    // A short film: two people under the moon, a play button, a progress bar
    const a = sick ? 0.45 : 1;
    dot(c, sw * 0.22, sy + sh * 0.2, 0.05 * h, rgba(col.text, 0.85 * a));
    for (const e of [-1, 1]) {
      const bx = e * sw * 0.15 + 0.01 * h * Math.sin(p.t * 2 + e);
      dot(c, bx, sh * 0.06, 0.047 * h, rgba(col.text, 0.5 * a));
      box(c, bx - 0.058 * h, sh * 0.06 + 0.055 * h, 0.116 * h, 0.34 * h, 0.05 * h, rgba(col.text, 0.5 * a));
    }
    box(c, sx, sy + sh * 0.8, sw, sh * 0.2, 0, rgba(col.bg, 0.6));
    box(c, sx + sw * 0.1, sy + sh * 0.885, sw * 0.8, 0.012 * h, 4, rgba(col.text, 0.3));
    box(c, sx + sw * 0.1, sy + sh * 0.885, sw * 0.8 * ((p.t * 0.06 + 0.2) % 1), 0.012 * h, 4, col.accent);
    c.beginPath();
    c.moveTo(-0.045 * h, -0.17 * h);
    c.lineTo(0.06 * h, -0.105 * h);
    c.lineTo(-0.045 * h, -0.04 * h);
    c.closePath();
    c.fillStyle = rgba(col.text, 0.9 * a);
    c.fill();
  } else {
    const s = 0.15 * h;
    c.beginPath();
    c.moveTo(0, -0.24 * h);
    c.lineTo(s, 0.02 * h);
    c.lineTo(-s, 0.02 * h);
    c.closePath();
    c.fillStyle = col.error;
    c.strokeStyle = col.error;
    c.lineWidth = 0.035 * h;
    c.lineJoin = "round";
    c.stroke();
    c.fill();
    line(c, [[0, -0.15 * h], [0, -0.075 * h]], 0.032 * h, col.bg);
    dot(c, 0, -0.022 * h, 0.018 * h, col.bg);
    for (let k = 0; k < 3; k++) box(c, -sw * 0.36, 0.12 * h + k * 0.075 * h, sw * (k === 2 ? 0.46 : 0.72), 0.034 * h, 6, rgba(col.text, 0.8));
  }
  if (sick)
    for (let k = 0; k < 5; k++) {
      const y = sy + (((p.t * (0.24 + k * 0.09) + k * 0.21) % 1) * sh);
      box(c, sx, y, sw, 0.012 * h, 0, rgba(col.error, 0.45));
    }
  c.restore();
  box(c, -0.05 * h, -h / 2 + 0.05 * h, 0.1 * h, 0.02 * h, 0.01 * h, col.bg);
  c.restore();
  if (p.label) labels.push({ text: p.label, x: p.x, y: p.y - h / 2 - 50, size: 34, color: alarm || sick ? col.error : col.muted, alpha: 1 });
};

/** Text board, (x, y) is the center, `size` the width, one row per line. */
const board: Draw = (c, p, col, labels) => {
  if (p.state === "hidden") return;
  const rows = (p.lines ?? []).slice(0, 4);
  const w = p.size;
  const rh = 92;
  const h = rows.length * rh + 44;
  const k = p.prev === "hidden" ? outBack(clamp(p.u / 0.25), 1) : 1;
  c.save();
  c.translate(p.x, p.y);
  c.scale(k, k);
  box(c, -w / 2, -h / 2, w, h, 26, mixHex(col.panel, col.panelBorder, 0.25), mixHex(col.muted, col.bg, 0.45), 7);
  const pick = Number(p.state.split("-")[1] ?? 0) - 1;
  const bad = p.state.startsWith("error");
  rows.forEach((text, i) => {
    const y = -h / 2 + 22 + i * rh;
    const on = i === pick;
    const flash = bad && p.u < 0.9 ? 0.75 + 0.25 * Math.sin(p.t * 26) : 1;
    box(c, -w / 2 + 22, y + 7, w - 44, rh - 14, 14, on ? mixHex(bad ? col.error : col.accent, col.text, 1 - flash) : col.bg, on ? undefined : mixHex(col.panelBorder, col.bg, 0.2), 3);
    labels.push({ text, x: p.x, y: p.y + (y + rh / 2) * k, size: 36, color: on ? col.bg : col.text, alpha: clamp(k) });
  });
  c.restore();
  if (p.label) labels.push({ text: p.label, x: p.x, y: p.y - h / 2 - 42, size: 32, color: col.muted, alpha: 1 });
};

/** Speech bubble, (x, y) is the center, the tail points down. Up to 3 `lines`. */
const bubble: Draw = (c, p, col, labels) => {
  if (p.state === "hidden") return;
  const rows = p.lines ?? (p.label ? [p.label] : []);
  const w = p.size;
  const h = rows.length * 54 + 52;
  const bad = p.state === "error";
  const k = p.prev === "hidden" ? outBack(clamp(p.u / 0.22), 1.6) : 1;
  c.save();
  c.translate(p.x, p.y);
  c.scale(k, k);
  const edge = bad ? col.error : col.text;
  box(c, -w / 2, -h / 2, w, h, 34, edge, col.bg, 8);
  // Drawn over the outline so the tail joins the bubble.
  c.beginPath();
  c.moveTo(-26, h / 2 - 8);
  c.lineTo(-6, h / 2 + 46);
  c.lineTo(34, h / 2 - 8);
  c.closePath();
  c.fillStyle = edge;
  c.fill();
  c.restore();
  rows.forEach((text, i) => labels.push({ text, x: p.x, y: p.y + (-h / 2 + 53 + i * 54) * k, size: 38, color: col.bg, alpha: clamp(k) }));
};

/** Wall calendar, flips from `lines[0]` to `lines[1]`. (x, y) is the center, `size` the width. */
const calendar: Draw = (c, p, col, labels) => {
  const w = p.size;
  const h = w * 0.72;
  const after = p.state === "after";
  const q = after ? clamp(p.u / 0.5) : 1;
  const paper = (sy: number) => {
    c.save();
    c.translate(p.x, p.y - h / 2 + 0.2 * h);
    c.scale(1, sy);
    box(c, -w / 2, 0, w, 0.8 * h, 14, col.text);
    c.restore();
  };
  if (after && q < 1) glow(c, p.x, p.y, w * 0.9, col.accent, 0.5 * (1 - q));
  paper(1);
  if (after && q < 0.5) paper(1 - q * 1.6);
  box(c, p.x - w / 2 - 5, p.y - h / 2, w + 10, 0.25 * h, 14, after ? col.accent : mixHex(col.muted, col.bg, 0.6), col.bg, 6);
  for (const e of [-1, 1]) box(c, p.x + e * w * 0.28 - 9, p.y - h / 2 - 20, 18, 48, 9, col.text, col.bg, 5);
  const text = p.lines?.[after && q > 0.3 ? 1 : 0] ?? p.label;
  if (text) labels.push({ text, x: p.x, y: p.y + 0.1 * h, size: Math.round(Math.min(0.3 * w, (w * 0.86) / (text.length * 0.6))), color: col.bg, alpha: after ? clamp(Math.abs(q - 0.3) * 6) : 1 });
};

/** Alarm light, (x, y) is its base. */
const siren: Draw = (c, p, col) => {
  const s = p.size;
  const on = p.state === "on";
  if (on) {
    glow(c, p.x, p.y - s * 0.4, s * 2.6, col.error, 0.35 + 0.2 * Math.sin(p.t * 12));
    for (const e of [0, Math.PI]) {
      const a = p.t * 5 + e;
      c.beginPath();
      c.moveTo(p.x, p.y - s * 0.4);
      c.lineTo(p.x + Math.cos(a - 0.2) * s * 3.4, p.y - s * 0.4 + Math.sin(a - 0.2) * s * 1.5);
      c.lineTo(p.x + Math.cos(a + 0.2) * s * 3.4, p.y - s * 0.4 + Math.sin(a + 0.2) * s * 1.5);
      c.closePath();
      c.fillStyle = rgba(col.error, 0.2);
      c.fill();
    }
  }
  c.beginPath();
  c.moveTo(p.x - s * 0.38, p.y - s * 0.16);
  c.lineTo(p.x - s * 0.38, p.y - s * 0.45);
  c.arc(p.x, p.y - s * 0.45, s * 0.38, Math.PI, TAU);
  c.lineTo(p.x + s * 0.38, p.y - s * 0.16);
  c.closePath();
  c.fillStyle = on ? col.error : mixHex(col.error, col.bg, 0.68);
  c.fill();
  c.strokeStyle = col.bg;
  c.lineWidth = 6;
  c.stroke();
  box(c, p.x - s * 0.5, p.y - s * 0.2, s, s * 0.2, 8, mixHex(col.muted, col.bg, 0.6));
};

/** Something small lying or flying on the stage, (x, y) is the center. */
const item: Draw = (c, p, col) => {
  if (p.state === "hidden") return;
  const s = p.size;
  c.save();
  c.translate(p.x, p.y + 5 * Math.sin(p.t * 5 + p.x));
  c.rotate(0.12 * Math.sin(p.t * 4 + p.x) + 0.25 * p.moving * Math.sin(p.t * 9));
  glow(c, 0, 0, s, col.accent, 0.32);
  box(c, -s / 2, -s / 2, s, s, s * 0.24, col.bg, col.accent, s * 0.07);
  const ink = col.accent;
  const lw = s * 0.085;
  if (p.icon === "photo") {
    box(c, -s * 0.28, -s * 0.24, s * 0.56, s * 0.48, s * 0.06, null, ink, lw * 0.8);
    dot(c, -s * 0.12, -s * 0.09, s * 0.055, ink);
    line(c, [[-s * 0.24, s * 0.17], [-s * 0.02, -s * 0.03], [s * 0.1, s * 0.1], [s * 0.17, s * 0.02], [s * 0.26, s * 0.13]], lw * 0.7, ink);
  } else if (p.icon === "note") {
    box(c, -s * 0.21, -s * 0.27, s * 0.42, s * 0.54, s * 0.05, null, ink, lw * 0.8);
    for (const k of [-1, 0, 1]) line(c, [[-s * 0.1, k * s * 0.13], [s * 0.1, k * s * 0.13]], lw * 0.7, ink);
  } else if (p.icon === "coin") {
    c.beginPath();
    c.arc(0, 0, s * 0.27, 0, TAU);
    c.strokeStyle = ink;
    c.lineWidth = lw;
    c.stroke();
    line(c, [[0, -s * 0.14], [0, s * 0.14]], lw, ink);
  } else if (p.icon === "message") {
    box(c, -s * 0.28, -s * 0.23, s * 0.56, s * 0.38, s * 0.1, ink);
    line(c, [[-s * 0.1, s * 0.12], [-s * 0.16, s * 0.27]], lw, ink);
    for (const k of [-1, 0, 1]) dot(c, k * s * 0.14, -s * 0.04, s * 0.04, col.bg);
  } else {
    // Key
    c.beginPath();
    c.arc(-s * 0.13, 0, s * 0.13, 0, TAU);
    c.strokeStyle = ink;
    c.lineWidth = lw;
    c.stroke();
    line(c, [[0, 0], [s * 0.29, 0], [s * 0.29, s * 0.13]], lw, ink);
    line(c, [[s * 0.16, 0], [s * 0.16, s * 0.1]], lw, ink);
  }
  c.restore();
};

/** Framed photo; "revealed" = the pixel grid appears, the red cells are data hidden inside. (x, y) is the center. */
const picture: Draw = (c, p, col, labels) => {
  const w = p.size;
  const h = w * 0.78;
  const [x0, y0] = [p.x - w / 2, p.y - h / 2];
  const shown = p.state === "revealed" ? clamp(p.u / 1.1) : 0;
  if (shown > 0) glow(c, p.x, p.y, w * 0.85, col.error, 0.25 * shown);
  box(c, x0 - 16, y0 - 16, w + 32, h + 32, 18, mixHex(col.muted, col.bg, 0.55), col.bg, 6);
  c.save();
  c.beginPath();
  c.roundRect(x0, y0, w, h, 8);
  c.clip();
  box(c, x0, y0, w, h, 0, mixHex(col.accent2, col.bg, 0.45));
  dot(c, x0 + w * 0.72, y0 + h * 0.3, w * 0.1, col.text);
  for (const [cx, top, half, k] of [[0.3, 0.38, 0.42, 0.42], [0.72, 0.52, 0.4, 0.62]] as const) {
    c.beginPath();
    c.moveTo(x0 + w * (cx - half), y0 + h);
    c.lineTo(x0 + w * cx, y0 + h * top);
    c.lineTo(x0 + w * (cx + half), y0 + h);
    c.closePath();
    c.fillStyle = mixHex(col.accent, col.bg, k);
    c.fill();
  }
  if (shown > 0) {
    const n = 12;
    const cell = w / n;
    const rows = Math.ceil(h / cell);
    c.fillStyle = rgba(col.bg, 0.5 * shown);
    c.fillRect(x0, y0, w, h);
    for (let r = 0; r < rows; r++)
      for (let k = 0; k < n; k++) {
        const order = (r * n + k) / (rows * n);
        if (order > shown) continue;
        const v = Math.abs(Math.sin(r * 12.9898 + k * 78.233) * 43758.5453) % 1;
        const hot = v > 0.62 && r < rows * 0.6;
        c.fillStyle = hot ? rgba(col.error, 0.65 + 0.35 * Math.sin(p.t * 6 + v * 20)) : rgba(col.text, 0.06 + 0.1 * v);
        c.fillRect(x0 + k * cell + 2, y0 + r * cell + 2, cell - 4, cell - 4);
      }
  }
  c.restore();
  if (p.label) labels.push({ text: p.label, x: p.x, y: y0 + h + 58, size: 34, color: shown > 0.6 ? col.error : col.muted, alpha: p.state === "revealed" ? clamp((p.u - 0.7) / 0.3) : 0 });
};

/** Window onto the city at night; "fireworks" = fireworks go off. (x, y) is the center, `size` the width. */
const windowProp: Draw = (c, p, col) => {
  const w = p.size;
  const h = w * 0.72;
  const [x0, y0] = [p.x - w / 2, p.y - h / 2];
  const party = p.state === "fireworks";
  box(c, x0 - 14, y0 - 14, w + 28, h + 28, 16, mixHex(col.muted, col.bg, 0.5), col.bg, 6);
  c.save();
  c.beginPath();
  c.roundRect(x0, y0, w, h, 6);
  c.clip();
  box(c, x0, y0, w, h, 0, mixHex(col.accent2, col.bg, 0.86));
  for (let k = 0; k < 14; k++) dot(c, x0 + ((k * 0.618) % 1) * w, y0 + ((k * 0.377) % 1) * h * 0.5, 2.6, rgba(col.text, 0.35 + 0.3 * Math.sin(p.t * 3 + k)));
  if (party) {
    const tones = [col.accent, col.text, col.accent2];
    for (let k = 0; k < 4; k++) {
      const life = p.u * 0.85 - k * 0.27;
      if (life < 0) continue;
      const q = life % 1;
      const turn = Math.floor(life) + k;
      const cx = x0 + w * (0.18 + ((turn * 0.37) % 0.68));
      const cy = y0 + h * (0.2 + ((turn * 0.23) % 0.25));
      const color = tones[turn % 3];
      if (q < 0.22) line(c, [[cx, mix(y0 + h * 0.8, cy, q / 0.22)], [cx, mix(y0 + h * 0.8, cy, q / 0.22) + 26]], 5, color);
      else {
        const e = (q - 0.22) / 0.78;
        const r = w * 0.17 * outBack(clamp(e * 1.6), 0.6);
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * TAU + turn;
          line(c, [[cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55 + 22 * e * e], [cx + Math.cos(a) * r, cy + Math.sin(a) * r + 34 * e * e]], 6, rgba(color, 1 - e));
        }
      }
    }
  }
  // Buildings with lit windows
  for (let k = 0; k < 7; k++) {
    const bw = w / 7;
    const bh = h * (0.2 + 0.24 * ((k * 0.61) % 1));
    box(c, x0 + k * bw, y0 + h - bh, bw - 4, bh, 0, mixHex(col.panelBorder, col.bg, 0.35));
    for (let r = 0; r < 4; r++) for (const e of [0.28, 0.66]) if ((k * 3 + r * 5 + (e > 0.5 ? 1 : 0)) % 3 && r * 24 + 14 < bh - 8) box(c, x0 + k * bw + bw * e - 6, y0 + h - bh + 14 + r * 24, 11, 13, 2, rgba(col.accent, 0.75));
  }
  c.restore();
  line(c, [[p.x, y0], [p.x, y0 + h]], 10, mixHex(col.muted, col.bg, 0.5));
};

export const PROPS: Record<PropKind, Draw> = { network, desk, gate, token, bug, link, datacenter, clock, toolbox, phone, board, bubble, calendar, siren, item, picture, window: windowProp };
/** Drawn in front of the figures (true) or behind them (false). */
export const PROP_FRONT: Record<PropKind, boolean> = { network: false, desk: true, gate: false, token: true, bug: true, link: false, datacenter: false, clock: false, toolbox: true, phone: false, board: false, bubble: true, calendar: false, siren: false, item: true, picture: false, window: false };
