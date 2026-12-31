/**
 * The stick figure kit: skeleton, poses, faces and how they are drawn.
 * Pure functions of time (no React, no Remotion): the same second always gives the same picture.
 *
 * Units: 1 = the figure's height. Positive x = the way the figure is facing, positive y = down.
 */
export type Ctx = CanvasRenderingContext2D;
export type Pt = readonly [number, number];

export interface StickColors {
  bg: string;
  panel: string;
  panelBorder: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  error: string;
}

export const TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / Math.max(b - a, 1e-6));
/** Snaps into a pose, overshoots a little, then settles, so movement feels alive. */
export const outBack = (k: number, c = 1.4) => 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const rgba = (hex: string, a: number) => `rgba(${channels(hex).join(", ")}, ${a})`;
export const mixHex = (a: string, b: string, k: number) => {
  const [p, q] = [channels(a), channels(b)];
  return `#${p.map((v, i) => Math.round(mix(v, q[i], k)).toString(16).padStart(2, "0")).join("")}`;
};

const hue = (hex: string) => {
  const [r, g, b] = channels(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (!d) return 0;
  return ((max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360;
};
/**
 * Red means "something is wrong" on stage. In a style whose second color is close to red (travel's coral),
 * use the muted color instead, or an ordinary phone screen would look like an alert.
 */
export const stageColors = (col: StickColors): StickColors => {
  const gap = Math.abs(hue(col.accent2) - hue(col.error));
  return Math.min(gap, 360 - gap) < 30 ? { ...col, accent2: col.muted } : col;
};

/* ---------- Poses ---------- */

const POSE_KEYS = [
  "lean", "bow", "hipX", "hipY", "air", "head", "headX", "headY",
  "fhx", "fhy", "bhx", "bhy", "fe", "be",
  "ffx", "ffy", "bfx", "bfy", "fk", "bk",
] as const;
/**
 * lean: torso tilt (rad, positive = forward) · bow: rounded back · hipX/hipY: hip offset (positive hipY = lower)
 * air: jump height · head: head tilt · headX/headY: head offset
 * fh/bh: front/back hand relative to the shoulder · fe/be: which way the elbow bends (-1..1)
 * ff/bf: front/back foot relative to the spot on the floor · fk/bk: which way the knee bends
 */
export type Pose = Record<(typeof POSE_KEYS)[number], number>;
export type Hand = "dot" | "thumb" | "point" | "open";

const STAND: Pose = {
  lean: 0, bow: 0, hipX: 0, hipY: 0.005, air: 0, head: 0, headX: 0, headY: 0,
  fhx: 0.07, fhy: 0.275, bhx: -0.07, bhy: 0.275, fe: -1, be: -1,
  ffx: 0.07, ffy: 0, bfx: -0.07, bfy: 0, fk: 1, bk: 1,
};
const pose = (p: Partial<Pose>): Pose => ({ ...STAND, ...p });

export interface PoseInput {
  /** Seconds since the pose started. */
  u: number;
  /** Seconds since the scene started, so breathing and shaking don't jump when the pose changes. */
  t: number;
  /** Distance walked so far (in figure heights), so feet don't slide. */
  dist: number;
}

const stride = (dist: number, len: number, reach: number, lift: number, side: 0 | 1): Pt => {
  // Half the cycle the foot is on the floor pushing back, the other half it lifts and swings forward.
  const p = (((dist / len + side * 0.5) % 1) + 1) % 1;
  if (p < 0.5) return [mix(reach, -reach, p * 2), 0];
  const k = (p - 0.5) * 2;
  return [mix(-reach, reach, smooth(k)), -Math.sin(k * Math.PI) * lift];
};

export const POSES = {
  /** Standing, breathing. */
  stand: ({ t }) => pose({ hipY: 0.006 + 0.004 * Math.sin(t * 3), headY: 0.004 * Math.sin(t * 3 - 0.6) }),
  /** Typing at a standing desk. */
  type: ({ t }) => {
    const k = Math.sin(t * 21);
    return pose({
      lean: 0.13, bow: 0.02, headX: 0.012, head: 0.06 + 0.02 * Math.sin(t * 5),
      fhx: 0.235, fhy: 0.072 + 0.02 * k, bhx: 0.175, bhy: 0.072 - 0.02 * k, ffx: 0.06, bfx: -0.1,
    });
  },
  /** Arm swings up, then hits Enter. */
  "press-enter": ({ u }) => {
    const up = smooth(ramp(u, 0, 0.26));
    const down = Math.pow(ramp(u, 0.32, 0.4), 2);
    return pose({
      lean: mix(0.02, 0.2, down) - 0.08 * up * (1 - down), hipY: 0.03 * down,
      fhx: mix(mix(0.2, 0.22, up), 0.23, down), fhy: mix(mix(0.13, -0.22, up), 0.085, down),
      bhx: -0.12, bhy: 0.1, be: -1, head: mix(-0.12, 0.1, down), ffx: 0.08, bfx: -0.11,
    });
  },
  /** Both hands on the head, shaking. */
  panic: ({ t }) => {
    const j = Math.sin(t * 34) * 0.005;
    return pose({
      lean: -0.1, hipX: j, hipY: 0.035, headX: -j, head: 0.05 * Math.sin(t * 9), headY: 0.01,
      fhx: 0.155, fhy: -0.17, bhx: -0.15, bhy: -0.17, fe: -1, be: 1, ffx: 0.12, bfx: -0.13,
    });
  },
  /** Jumps back in surprise. */
  startle: ({ u }) => {
    const j = Math.sin(clamp(u / 0.42) * Math.PI);
    return pose({
      lean: -0.24, air: 0.13 * j, hipY: 0.03 * (1 - j), head: -0.1,
      fhx: 0.24, fhy: -0.12, bhx: -0.24, bhy: -0.1, fe: -1, be: 1,
      ffx: 0.16, ffy: -0.05 * j, bfx: -0.12, bfy: -0.09 * j,
    });
  },
  /** On guard, hands on hips. */
  guard: ({ t }) => pose({
    lean: -0.04, headY: 0.004 * Math.sin(t * 3), fhx: 0.05, fhy: 0.235, bhx: -0.05, bhy: 0.235, fe: 1, be: -1, ffx: 0.1, bfx: -0.1,
  }),
  /** Leaning in to look at something. */
  inspect: ({ t }) => pose({
    lean: 0.3, bow: 0.03, headX: 0.03, head: 0.16 + 0.03 * Math.sin(t * 7), fhx: 0.16, fhy: 0.13, bhx: -0.06, bhy: 0.22, ffx: 0.1, bfx: -0.12, hipX: -0.03,
  }),
  /** Thumbs up. */
  "thumbs-up": ({ t }) => pose({
    lean: -0.07, head: -0.08 + 0.03 * Math.sin(t * 8), fhx: 0.23, fhy: -0.05 + 0.008 * Math.sin(t * 8), fe: -1, bhx: -0.05, bhy: 0.235, ffx: 0.09, bfx: -0.09,
  }),
  /** Shrug, palms open. */
  shrug: ({ u }) => {
    const k = Math.sin(clamp(u / 0.5) * Math.PI) * 0.02;
    return pose({ headY: 0.02 - k, head: 0.14, fhx: 0.25, fhy: 0.05 - k, bhx: -0.25, bhy: 0.05 - k, fe: -1, be: 1 });
  },
  /** Holding something overhead, searching on tiptoe. */
  "hold-up": ({ t }) => pose({
    lean: 0.05 * Math.sin(t * 3.4), hipX: 0.02 * Math.sin(t * 3.4), hipY: -0.004, air: 0.012 + 0.012 * Math.abs(Math.sin(t * 6.8)),
    head: -0.16 + 0.06 * Math.sin(t * 3.4), headX: 0.012, fhx: 0.15, fhy: -0.3, bhx: -0.13, bhy: -0.3, fe: -1, be: 1,
    ffx: 0.08 + 0.02 * Math.sin(t * 6.8), bfx: -0.08,
  }),
  /** Head down, tapping a phone. */
  "tap-phone": ({ t }) => pose({
    lean: 0.06, bow: 0.02, head: 0.2, headX: 0.015, headY: 0.012, fhx: 0.17, fhy: 0.045, fe: -1,
    bhx: 0.115 + 0.022 * Math.sin(t * 17), bhy: 0.085 + 0.012 * Math.sin(t * 17), ffx: 0.07, bfx: -0.08,
  }),
  /** Shaking a phone. */
  "shake-phone": ({ t }) => pose({
    lean: -0.03 + 0.03 * Math.sin(t * 24), head: 0.1, fhx: 0.19 + 0.02 * Math.sin(t * 24), fhy: -0.05 + 0.055 * Math.sin(t * 24), fe: -1,
    bhx: -0.05, bhy: 0.235, hipY: 0.02,
  }),
  /** Pointing ahead. */
  point: ({ u }) => pose({
    lean: 0.12, headX: 0.012, fhx: 0.29 - 0.03 * Math.exp(-u * 8), fhy: -0.07, fe: -1, bhx: -0.05, bhy: 0.235, be: -1, ffx: 0.13, bfx: -0.1, hipY: 0.02,
  }),
  /** Running. */
  run: ({ dist }) => {
    const [ffx, ffy] = stride(dist, 0.86, 0.2, 0.15, 0);
    const [bfx, bfy] = stride(dist, 0.86, 0.2, 0.15, 1);
    const s = Math.sin((dist / 0.86) * TAU);
    return pose({
      lean: 0.3, headX: 0.012, hipY: 0.035, air: 0.03 * Math.abs(s), head: -0.1,
      ffx, ffy, bfx, bfy, fhx: 0.04 - ffx * 0.85, fhy: 0.15 - 0.05 * Math.abs(s), bhx: 0.04 - bfx * 0.85, bhy: 0.15 - 0.05 * Math.abs(s),
    });
  },
  /** Skidding to a stop. */
  skid: () => pose({ lean: -0.26, hipY: 0.05, hipX: -0.06, fhx: 0.2, fhy: 0.05, bhx: -0.2, bhy: 0.0, be: 1, ffx: 0.17, bfx: 0.03 }),
  /** Leaning back to pull something (both hands on `grab`), one foot against the wall. */
  pull: ({ t }) => {
    const k = 0.5 + 0.5 * Math.sin(t * 7.5);
    return pose({
      lean: -0.42 - 0.13 * k, bow: -0.02, hipX: -0.12 - 0.035 * k, hipY: 0.07, head: -0.12 + 0.05 * Math.sin(t * 29),
      fhx: 0.27, fhy: 0.05, bhx: 0.25, bhy: 0.08, ffx: 0.15, ffy: -0.13, bfx: -0.03, fk: 1, bk: 1,
    });
  },
  /** Fallen, sitting on the floor. */
  fall: ({ u }) => {
    const b = Math.abs(Math.sin(clamp(u / 0.4) * Math.PI)) * 0.03 * (u < 0.4 ? 1 : 0);
    return pose({
      lean: -0.3, hipX: -0.1, hipY: 0.325, air: b, head: 0.08, fhx: -0.07, fhy: 0.255, bhx: -0.17, bhy: 0.235, fe: 1, be: 1,
      ffx: 0.2, ffy: -0.015, bfx: 0.12, bfy: -0.01, fk: 1, bk: 1,
    });
  },
  /** Hands on knees, out of breath. */
  "catch-breath": ({ t }) => {
    const k = Math.sin(t * 9);
    return pose({
      lean: 0.55 + 0.05 * k, bow: 0.03, hipX: -0.07, hipY: 0.05, headX: 0.02, headY: 0.012 * k, head: 0.05,
      fhx: 0.0, fhy: 0.235, bhx: -0.09, bhy: 0.225, fe: -1, be: -1, ffx: 0.08, bfx: -0.08,
    });
  },
  /** Tapping a watch, foot tapping too. */
  "check-watch": ({ t }) => {
    const tap = Math.max(0, Math.sin(t * 11));
    return pose({
      lean: 0.03, head: 0.17, headX: 0.012, fhx: 0.17, fhy: 0.06, fe: -1, bhx: 0.12 - 0.02 * tap, bhy: 0.02 + 0.03 * tap, be: -1,
      ffx: 0.1, ffy: -0.022 * tap, bfx: -0.07,
    });
  },
  /** Holding a card out. */
  "show-card": ({ u }) => pose({
    lean: 0.16, hipX: 0.03, fhx: 0.28, fhy: -0.1 + 0.02 * Math.exp(-u * 6), fe: -1, bhx: -0.12, bhy: 0.2, ffx: 0.15, bfx: -0.1, hipY: 0.02,
  }),
  /** Jumping for joy. */
  cheer: ({ u }) => {
    const j = Math.abs(Math.sin(u * 7.2));
    return pose({
      air: 0.13 * j, hipY: 0.05 * (1 - j), head: 0.08 * Math.sin(u * 7.2), fhx: 0.21, fhy: -0.25, bhx: -0.21, bhy: -0.25, fe: -1, be: 1,
      ffx: 0.1 + 0.03 * j, ffy: -0.05 * j, bfx: -0.1 - 0.03 * j, bfy: -0.05 * j,
    });
  },
  /** Crouched, arms over the head. */
  duck: ({ t }) => {
    const j = Math.sin(t * 30) * 0.004;
    return pose({
      lean: 0.42, bow: 0.05, hipX: -0.09 + j, hipY: 0.215, head: 0.3, headX: 0.01, headY: 0.02,
      fhx: 0.15, fhy: -0.13, bhx: -0.02, bhy: -0.16, fe: -1, be: 1, ffx: 0.08, bfx: -0.1, fk: 1, bk: 1,
    });
  },
  /** Tiptoeing, hands tucked in. */
  sneak: ({ dist, t }) => {
    const [ffx, ffy] = stride(dist, 0.5, 0.12, 0.13, 0);
    const [bfx, bfy] = stride(dist, 0.5, 0.12, 0.13, 1);
    return pose({
      lean: 0.24, bow: 0.05, hipY: 0.06, head: -0.06 + 0.05 * Math.sin(t * 4), ffx, ffy, bfx, bfy,
      fhx: 0.17, fhy: 0.05 + 0.015 * Math.sin(t * 9), bhx: 0.12, bhy: 0.07 - 0.015 * Math.sin(t * 9), fe: -1, be: -1,
    });
  },
  /** Lugging a sack over the shoulder. */
  carry: ({ dist, t }) => {
    const [ffx, ffy] = stride(dist, 0.6, 0.14, 0.08, 0);
    const [bfx, bfy] = stride(dist, 0.6, 0.14, 0.08, 1);
    return pose({
      lean: 0.26, bow: 0.04, hipY: 0.05 + 0.008 * Math.sin(t * 6), head: -0.12, ffx, ffy, bfx, bfy,
      fhx: 0.09, fhy: 0.0, bhx: -0.03, bhy: -0.03, fe: 1, be: -1,
    });
  },
  /** Reaching for something ahead. */
  reach: ({ u, t }) => pose({
    lean: 0.2 + 0.02 * Math.sin(t * 6), hipX: 0.03, head: -0.12, headX: 0.015,
    fhx: 0.29 - 0.05 * Math.exp(-u * 7), fhy: -0.14 + 0.012 * Math.sin(t * 6), fe: -1, bhx: -0.09, bhy: 0.19, ffx: 0.15, bfx: -0.12, hipY: 0.015,
  }),
  /** Nodding off on their feet: the head sinks, then jerks up. */
  doze: ({ t }) => {
    const k = (t % 1.9) / 1.9;
    const nod = k < 0.8 ? smooth(k / 0.8) : 1 - smooth((k - 0.8) / 0.2);
    return pose({ lean: 0.02 + 0.09 * nod, bow: 0.02, head: 0.05 + 0.42 * nod, headY: 0.02 * nod, hipY: 0.01 + 0.012 * nod, fhx: 0.06, fhy: 0.26, bhx: -0.04, bhy: 0.265 });
  },
  /** Hand to the ear, listening. */
  listen: ({ t }) => pose({
    lean: 0.1, head: 0.12 + 0.02 * Math.sin(t * 5), headX: 0.012, fhx: 0.17, fhy: -0.09, fe: -1, bhx: -0.05, bhy: 0.235, ffx: 0.09, bfx: -0.09,
  }),
  /** Wiping the brow in relief. */
  relief: ({ u, t }) => {
    const k = smooth(clamp(u / 0.9));
    return pose({
      lean: -0.05, head: -0.05, headY: 0.012 * Math.sin(t * 3.5), hipY: 0.012 + 0.008 * Math.sin(t * 3.5),
      fhx: mix(0.05, 0.2, k), fhy: -0.17 + 0.03 * k, fe: -1, bhx: -0.06, bhy: 0.24, ffx: 0.08, bfx: -0.08,
    });
  },
} satisfies Record<string, (i: PoseInput) => Pose>;
export type PoseName = keyof typeof POSES;
export const POSE_NAMES = Object.keys(POSES) as PoseName[];

const POSE_HAND: Partial<Record<PoseName, Hand>> = { "thumbs-up": "thumb", "point": "point", "shrug": "open", "startle": "open", "reach": "open" };
/** Poses that should land faster or slower than the default (seconds). */
const POSE_IN: Partial<Record<PoseName, number>> = { "startle": 0.12, "fall": 0.16, "press-enter": 0.08, "run": 0.2, "show-card": 0.2, "duck": 0.2, "sneak": 0.2 };
export const poseIn = (p: PoseName) => POSE_IN[p] ?? 0.26;
export const poseHand = (p: PoseName): Hand => POSE_HAND[p] ?? "dot";

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const o = {} as Pose;
  for (const key of POSE_KEYS) o[key] = mix(a[key], b[key], k);
  return o;
};

/* ---------- Faces ---------- */

const FACE_KEYS = ["wide", "lid", "look", "lookY", "brow", "browY", "mw", "curve", "open", "joy", "squeeze"] as const;
/**
 * wide: eyes wide open · lid: eyes closed · look/lookY: gaze · brow: eyebrows (positive = frown, negative = worry) · browY: raised
 * mw: mouth width · curve: smile (positive) or frown (negative) · open: mouth open · joy: smiling eyes ^^ · squeeze: eyes shut tight ><
 */
export type Face = Record<(typeof FACE_KEYS)[number], number>;
const face = (f: Partial<Face>): Face => ({
  wide: 0, lid: 0, look: 0.4, lookY: 0, brow: 0, browY: 0, mw: 0.06, curve: 0.4, open: 0, joy: 0, squeeze: 0, ...f,
});
export const FACES = {
  neutral: face({}),
  focused: face({ look: 0.8, lookY: 0.5, brow: 0.35, browY: -0.1, mw: 0.045, curve: 0.15 }),
  happy: face({ joy: 1, browY: 0.5, mw: 0.078, curve: 1, open: 0.6 }),
  confident: face({ look: 0.7, lid: 0.35, brow: 0.2, browY: 0.2, mw: 0.075, curve: 0.9 }),
  shocked: face({ wide: 1, look: 0.2, lookY: -0.3, brow: -0.8, browY: 1, mw: 0.062, curve: -0.25, open: 1 }),
  worried: face({ wide: 0.35, look: 0.5, brow: -0.9, browY: 0.4, mw: 0.062, curve: -0.8, open: 0.12 }),
  annoyed: face({ look: 0.6, lookY: 0.3, brow: 1, browY: -0.2, mw: 0.07, curve: -0.8, open: 0.1 }),
  straining: face({ squeeze: 1, brow: 1, browY: -0.25, mw: 0.074, curve: -0.3, open: 0.42 }),
  curious: face({ wide: 0.3, look: 0.8, lookY: 0.2, brow: -0.25, browY: 0.7, mw: 0.035, curve: -0.2 }),
  asleep: face({ lid: 1, look: 0.2, brow: -0.2, browY: 0.1, mw: 0.03, curve: -0.1, open: 0.22 }),
  sly: face({ look: 0.9, brow: 0.9, browY: 0.15, mw: 0.08, curve: 0.95, open: 0.12 }),
  dazed: face({ wide: 0.8, look: 0, lookY: 0, brow: -0.6, browY: 0.5, mw: 0.075, curve: -0.35, open: 0.3 }),
} satisfies Record<string, Face>;
export type FaceName = keyof typeof FACES;
export const FACE_NAMES = Object.keys(FACES) as FaceName[];
export const mixFace = (a: Face, b: Face, k: number): Face => {
  const o = {} as Face;
  for (const key of FACE_KEYS) o[key] = mix(a[key], b[key], k);
  return o;
};

/* ---------- Characters ---------- */

export const LOOKS = ["engineer", "colleague", "robot", "person", "villain"] as const;
/** engineer: headset in the accent color · colleague: glasses, hair bun, lanyard · robot: square head with a screen (for software and tools)
 * person: short hair, no accessories · villain: red body, beanie, mask (an attacker, a scam, malware). */
export type Look = (typeof LOOKS)[number];
export const HOLDS = ["laptop", "phone", "toolbox", "card", "cup", "sack", "tape"] as const;
export type Hold = (typeof HOLDS)[number];

const HEAD = 0.148;
const TORSO = 0.265;
const NECK = 0.012;
const ARM = 0.168;
const LEG = 0.182;
const LINE = 0.034;

export interface FigureState {
  x: number;
  /** Floor level. */
  y: number;
  size: number;
  /** 1 = facing right, -1 = facing left; in between while turning. */
  facing: number;
  pose: Pose;
  face: Face;
  hand: Hand;
  look: Look;
  hold?: Hold;
  /** Point both hands hold on to (frame coordinates) and how firmly, 0..1. */
  grab?: { at: Pt; k: number };
  /** The robot is malfunctioning: 0..1. */
  glitch: number;
  t: number;
  seed: number;
}
/** Where the head and hand ended up, to place effects. */
export interface Anchors {
  head: Pt;
  headR: number;
  hand: Pt;
}

/** Elbow or knee: two segments of length `l`, bending towards `bend`. */
const joint = (a: Pt, b: Pt, l: number, bend: number): { mid: Pt; end: Pt } => {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  let d = Math.hypot(dx, dy) || 1e-6;
  const max = l * 2 * 0.999;
  if (d > max) {
    dx *= max / d;
    dy *= max / d;
    d = max;
  }
  const h = Math.sqrt(Math.max(0, l * l - (d * d) / 4)) * bend;
  return { mid: [a[0] + dx / 2 + (dy / d) * h, a[1] + dy / 2 - (dx / d) * h], end: [a[0] + dx, a[1] + dy] };
};

/** Rounding radius at joint M. A tightly folded limb needs a small one, or the stroke overshoots into a spike. */
const bendRadius = (a: Pt, m: Pt, b: Pt, r: number) => {
  const [ux, uy, vx, vy] = [a[0] - m[0], a[1] - m[1], b[0] - m[0], b[1] - m[1]];
  const [lu, lv] = [Math.hypot(ux, uy), Math.hypot(vx, vy)];
  const half = Math.acos(clamp((ux * vx + uy * vy) / (lu * lv || 1), -1, 1)) / 2;
  return Math.min(r, Math.min(lu, lv) * 0.9 * Math.tan(half));
};

export const drawFigure = (c: Ctx, s: FigureState, col: StickColors): Anchors => {
  const { pose: p, size: H } = s;
  const robot = s.look === "robot";
  const skin = robot ? mixHex(col.text, col.accent2, 0.38) : s.look === "villain" ? mixHex(col.error, col.text, 0.14) : col.text;
  const dir = s.facing >= 0 ? 1 : -1;
  const turn = Math.max(0.15, Math.abs(s.facing));
  const w = LINE * H;

  // Shadow on the floor, smaller while jumping.
  const sh = 1 - clamp(p.air * 3, 0, 0.6);
  c.fillStyle = "rgba(0, 0, 0, 0.45)";
  c.beginPath();
  c.ellipse(s.x + p.hipX * H * dir * 0.6, s.y + 0.012 * H, 0.2 * H * sh, 0.026 * H * sh, 0, 0, TAU);
  c.fill();

  // Frame coordinates of a point given in figure units, with the origin on the floor.
  const P = (x: number, y: number): Pt => [s.x + x * H * dir, s.y + (y - p.air) * H];
  const local = (q: Pt): Pt => [((q[0] - s.x) / H) * dir, (q[1] - s.y) / H + p.air];

  const hip: Pt = [p.hipX, -(LEG * 2 * 0.985) + p.hipY];
  const sho: Pt = [hip[0] + Math.sin(p.lean) * TORSO, hip[1] - Math.cos(p.lean) * TORSO];
  const headA = p.lean * 0.55 + p.head;
  const head: Pt = [sho[0] + Math.sin(headA) * (HEAD + NECK) + p.headX, sho[1] - Math.cos(headA) * (HEAD + NECK) + p.headY];

  let fh: Pt = [sho[0] + p.fhx, sho[1] + p.fhy];
  let bh: Pt = [sho[0] + p.bhx, sho[1] + p.bhy];
  if (s.grab && s.grab.k > 0) {
    const g = local(s.grab.at);
    fh = [mix(fh[0], g[0], s.grab.k), mix(fh[1], g[1] - 0.025, s.grab.k)];
    bh = [mix(bh[0], g[0], s.grab.k), mix(bh[1], g[1] + 0.03, s.grab.k)];
  }
  const armF = joint(sho, fh, ARM, p.fe);
  const armB = joint(sho, bh, ARM, p.be);
  // Feet stay on the floor even with the jump added in.
  const legF = joint(hip, [p.ffx, p.ffy - 0.008], LEG, p.fk);
  const legB = joint(hip, [p.bfx, p.bfy - 0.008], LEG, p.bk);

  /** One arm or leg: the "outline" pass is a dark edge that separates it from the background, "ink" is the main color. */
  const limb = (a: Pt, m: Pt, b: Pt, color: string, foot: boolean, pass: "outline" | "ink") => {
    const [A, M, B] = [P(...a), P(...m), P(...b)];
    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = pass === "outline" ? col.bg : color;
    c.lineWidth = pass === "outline" ? w + 0.026 * H : w;
    c.beginPath();
    c.moveTo(...A);
    c.arcTo(M[0], M[1], B[0], B[1], bendRadius(A, M, B, 0.07 * H));
    c.lineTo(...B);
    if (foot) c.lineTo(B[0] + 0.042 * H * dir, B[1] + 0.002 * H);
    c.stroke();
  };
  const PASSES = ["outline", "ink"] as const;
  const back = mixHex(skin, col.bg, 0.3);

  if (s.hold === "sack") sack(c, P(sho[0] - 0.17, sho[1] + 0.03), H, dir, col, s.t);

  // Far arm and leg
  for (const pass of PASSES) {
    limb(sho, armB.mid, armB.end, back, false, pass);
    limb(hip, legB.mid, legB.end, back, true, pass);
  }
  dot(c, P(...armB.end), 0.024 * H, back);

  // Torso and near leg: outlined in one go so the hip joint has no seam.
  const [h0, s0] = [P(...hip), P(...sho)];
  const mid = P((hip[0] + sho[0]) / 2 - p.bow, (hip[1] + sho[1]) / 2);
  for (const pass of PASSES) {
    limb(hip, legF.mid, legF.end, skin, true, pass);
    c.strokeStyle = pass === "outline" ? col.bg : skin;
    c.lineWidth = w * 1.15 + (pass === "outline" ? 0.026 * H : 0);
    c.beginPath();
    c.moveTo(...h0);
    c.quadraticCurveTo(mid[0] * 2 - (h0[0] + s0[0]) / 2, mid[1] * 2 - (h0[1] + s0[1]) / 2, ...s0);
    c.stroke();
  }
  if (robot) chestShield(c, mid, H, col, s.glitch, s.t);
  if (s.look === "colleague") lanyard(c, s0, mid, H, dir, col);

  // A raised arm goes behind the head so it doesn't cover the face.
  const raised = fh[1] - sho[1] < -0.13;
  const frontArm = () => {
    for (const pass of PASSES) limb(sho, armF.mid, armF.end, skin, false, pass);
    dot(c, s0, w * 0.85, skin);
  };
  if (raised) frontArm();

  // Head
  const HC = P(...head);
  c.save();
  c.translate(...HC);
  c.rotate(headA * dir);
  const R = HEAD * H;
  if (robot) robotHead(c, R, s, col, skin, dir * turn);
  else humanHead(c, R, s, col, skin, dir, dir * turn);
  c.restore();

  // Something held with both hands sits in front of the face, under the near arm.
  const hand = P(...armF.end);
  if (s.hold && s.hold !== "sack") drawHold(c, s.hold, hand, P(...armB.end), H, dir, col);
  if (!raised) frontArm();
  drawHand(c, hand, P(...armF.mid), s.hand, H, dir, skin, col);
  return { head: HC, headR: R, hand };
};

const dot = (c: Ctx, [x, y]: Pt, r: number, color: string) => {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
};
export const line = (c: Ctx, pts: readonly Pt[], width: number, color: string) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
export const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | null, stroke?: string, lw = 0) => {
  c.beginPath();
  c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
};

const drawHand = (c: Ctx, at: Pt, elbow: Pt, kind: Hand, H: number, dir: number, skin: string, col: StickColors) => {
  const r = 0.026 * H;
  if (kind === "thumb") {
    for (const [color, lw] of [[col.bg, 0.052 * H], [skin, 0.028 * H]] as const) line(c, [at, [at[0] + 0.004 * H * dir, at[1] - 0.066 * H]], lw, color);
    dot(c, at, r * 1.35, skin);
    return;
  }
  dot(c, at, r, skin);
  const a = Math.atan2(at[1] - elbow[1], at[0] - elbow[0]);
  const fingers = kind === "point" ? [0] : kind === "open" ? [-0.6, 0, 0.6] : [];
  for (const f of fingers) line(c, [at, [at[0] + Math.cos(a + f) * 0.055 * H, at[1] + Math.sin(a + f) * 0.055 * H]], 0.018 * H, skin);
};

/* The face is drawn around (0,0), the center of the head, already rotated with it. `side` = facing (-1..1). */
const drawFace = (c: Ctx, R: number, s: FigureState, side: number, ink: string, white: string, tongue: string) => {
  const f = s.face;
  const cx = 0.2 * R * side;
  const gap = 0.36 * R;
  // A blink every few seconds.
  const b = (s.t + s.seed * 1.37) % 2.9;
  const lid = clamp(Math.max(f.lid, b < 0.13 ? Math.sin((b / 0.13) * Math.PI) : 0));
  const eyeY = -0.1 * R;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (const e of [-1, 1]) {
    // The far eye narrows slightly when the head turns.
    const x = cx + e * gap * (e * side < 0 ? 1 : 0.86);
    c.strokeStyle = ink;
    c.fillStyle = ink;
    c.lineWidth = 0.085 * R;
    if (s.glitch > 0.5 && s.look === "robot" && e * side > 0) {
      const q = 0.14 * R;
      line(c, [[x - q, eyeY - q], [x + q, eyeY + q]], 0.09 * R, ink);
      line(c, [[x + q, eyeY - q], [x - q, eyeY + q]], 0.09 * R, ink);
    } else if (f.joy > 0.5) {
      c.beginPath();
      c.arc(x, eyeY + 0.08 * R, 0.16 * R, Math.PI * 1.12, Math.PI * 1.88);
      c.stroke();
    } else if (f.squeeze > 0.5) {
      const q = 0.13 * R;
      line(c, [[x + q * e, eyeY - q], [x - q * e, eyeY], [x + q * e, eyeY + q]], 0.085 * R, ink);
    } else {
      const ring = f.wide * 0.27 * R;
      const open = 1 - lid;
      const px = x + f.look * side * 0.06 * R;
      const py = eyeY + f.lookY * 0.07 * R;
      if (ring > 0.1 * R) {
        c.lineWidth = 0.06 * R;
        c.beginPath();
        c.ellipse(x, eyeY, ring, Math.max(0.5, ring * open), 0, 0, TAU);
        c.fillStyle = white;
        c.fill();
        c.stroke();
        c.fillStyle = ink;
      }
      c.beginPath();
      c.ellipse(px, py, 0.1 * R, Math.max(0.022 * R, (0.135 - 0.03 * f.wide) * R * open), 0, 0, TAU);
      c.fill();
    }
    const by = eyeY - (0.32 + 0.12 * f.browY + 0.12 * f.wide) * R;
    const bw = 0.17 * R;
    const slant = f.brow * 0.13 * R * e;
    line(c, [[x - bw, by + slant], [x + bw, by - slant]], 0.075 * R, ink);
  }
  // Mouth: an upper and a lower curve, filled when open.
  const mx = cx * 1.15;
  const my = 0.42 * R;
  const mw = (f.mw / 0.148) * R;
  const k = f.curve * 0.2 * R;
  const o = f.open * 0.36 * R;
  c.beginPath();
  c.moveTo(mx - mw, my - k * 0.5);
  if (o > 0.05 * R) {
    c.quadraticCurveTo(mx, my + k - o * 0.7, mx + mw, my - k * 0.5);
    c.quadraticCurveTo(mx, my + k + o * 1.7, mx - mw, my - k * 0.5);
    c.closePath();
    c.fillStyle = ink;
    c.fill();
    c.lineWidth = 0.07 * R;
    c.strokeStyle = ink;
    c.stroke();
    if (f.squeeze > 0.5) {
      // Gritted teeth
      line(c, [[mx - mw * 0.7, my + k * 0.4 + o * 0.3], [mx + mw * 0.7, my + k * 0.4 + o * 0.3]], 0.1 * R, white);
    } else if (o > 0.15 * R) {
      c.save();
      c.clip();
      c.fillStyle = tongue;
      c.beginPath();
      c.ellipse(mx, my + k * 0.6 + o * 0.95, mw * 0.55, o * 0.4, 0, 0, TAU);
      c.fill();
      c.restore();
    }
  } else {
    c.quadraticCurveTo(mx, my + k * 1.5, mx + mw, my - k * 0.5);
    c.lineWidth = 0.085 * R;
    c.strokeStyle = ink;
    c.stroke();
  }
};

const humanHead = (c: Ctx, R: number, s: FigureState, col: StickColors, skin: string, dir: number, side: number) => {
  const outline = () => {
    c.strokeStyle = col.bg;
    c.lineWidth = 0.09 * R;
    c.stroke();
  };
  if (s.look === "colleague") {
    // Hair bun at the back
    c.beginPath();
    c.arc(-0.62 * R * dir, -0.92 * R, 0.36 * R, 0, TAU);
    c.fillStyle = mixHex(col.muted, col.bg, 0.25);
    c.fill();
    outline();
  }
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.fillStyle = skin;
  c.fill();
  outline();
  if (s.look === "colleague") {
    // Fringe
    c.save();
    c.beginPath();
    c.arc(0, 0, R * 0.96, 0, TAU);
    c.clip();
    c.beginPath();
    c.moveTo(-1.1 * R * dir, 0.05 * R);
    c.quadraticCurveTo(-0.5 * R * dir, -0.62 * R, 0.25 * R * dir, -0.6 * R);
    c.quadraticCurveTo(0.8 * R * dir, -0.58 * R, 1.1 * R * dir, -0.2 * R);
    c.lineTo(1.1 * R * dir, -1.2 * R);
    c.lineTo(-1.1 * R * dir, -1.2 * R);
    c.closePath();
    c.fillStyle = mixHex(col.muted, col.bg, 0.25);
    c.fill();
    c.restore();
  }
  if (s.look === "villain") {
    // Beanie and mask; white eyes stand out on the mask.
    c.save();
    c.beginPath();
    c.arc(0, 0, R * 1.02, 0, TAU);
    c.clip();
    box(c, -1.1 * R, -1.1 * R, 2.2 * R, 0.62 * R, 0, mixHex(col.panelBorder, col.bg, 0.25));
    box(c, -1.1 * R, -0.34 * R, 2.2 * R, 0.5 * R, 0, col.bg);
    c.restore();
    box(c, -1.04 * R, -0.62 * R, 2.08 * R, 0.24 * R, 0.1 * R, mixHex(col.muted, col.bg, 0.35), col.bg, 0.05 * R);
    c.fillStyle = "#FFFFFF";
    for (const e of [-1, 1]) {
      c.beginPath();
      c.ellipse(0.2 * R * side + e * 0.36 * R * (e * side < 0 ? 1 : 0.86), -0.1 * R, 0.2 * R, 0.18 * R, 0, 0, TAU);
      c.fill();
    }
  }
  drawFace(c, R, s, side, col.bg, "#FFFFFF", mixHex(col.error, col.text, 0.25));
  if (s.look === "villain") return;
  if (s.look === "person") {
    // Short hair: three tufts on top
    const hair = mixHex(col.accent2, col.bg, 0.3 + 0.18 * (s.seed % 3));
    c.save();
    c.beginPath();
    c.arc(0, 0, R * 0.98, 0, TAU);
    c.clip();
    c.beginPath();
    c.ellipse(-0.15 * R * dir, -0.98 * R, 1.05 * R, 0.5 * R, 0.12 * dir, 0, TAU);
    c.fillStyle = hair;
    c.fill();
    c.restore();
    for (const [a, l] of [[-0.35, 0.3], [0, 0.38], [0.35, 0.28]] as const)
      line(c, [[Math.sin(a) * 0.92 * R, -Math.cos(a) * 0.92 * R], [Math.sin(a + 0.25 * dir) * (0.95 + l) * R, -Math.cos(a) * (0.95 + l) * R]], 0.15 * R, hair);
    return;
  }
  if (s.look === "colleague") {
    // Round glasses
    const cx = 0.2 * R * side;
    c.strokeStyle = mixHex(col.accent2, col.bg, 0.15);
    c.lineWidth = 0.075 * R;
    for (const e of [-1, 1]) {
      c.beginPath();
      c.arc(cx + e * 0.36 * R * (e * side < 0 ? 1 : 0.86), -0.1 * R, 0.33 * R, 0, TAU);
      c.stroke();
    }
  } else {
    // Headset: a band over the head, one ear cup
    c.strokeStyle = col.accent;
    c.lineWidth = 0.17 * R;
    c.lineCap = "round";
    c.beginPath();
    c.arc(0, 0, 1.08 * R, dir > 0 ? Math.PI * 1.04 : Math.PI * 1.34, dir > 0 ? Math.PI * 1.66 : Math.PI * 1.96);
    c.stroke();
    const ex = -0.92 * R * dir;
    box(c, ex - 0.2 * R, -0.32 * R, 0.4 * R, 0.68 * R, 0.18 * R, col.accent, col.bg, 0.07 * R);
    c.beginPath();
    c.arc(ex + 0.5 * R * dir, 0.18 * R, 0.52 * R, dir > 0 ? Math.PI * 0.45 : Math.PI * 0.12, dir > 0 ? Math.PI * 0.88 : Math.PI * 0.55);
    c.strokeStyle = col.accent;
    c.lineWidth = 0.08 * R;
    c.stroke();
  }
};

const robotHead = (c: Ctx, R: number, s: FigureState, col: StickColors, skin: string, side: number) => {
  const bad = s.glitch > 0.5;
  const flick = bad && Math.sin(s.t * 40) > 0.2;
  line(c, [[0, -0.8 * R], [0, -1.35 * R]], 0.12 * R, skin);
  dot(c, [0, -1.42 * R], 0.17 * R, bad ? (flick ? col.error : mixHex(col.error, col.bg, 0.5)) : col.accent);
  for (const e of [-1, 1]) box(c, e * 1.12 * R - 0.12 * R, -0.3 * R, 0.24 * R, 0.6 * R, 0.08 * R, skin, col.bg, 0.06 * R);
  box(c, -1.08 * R, -0.95 * R, 2.16 * R, 1.9 * R, 0.42 * R, skin, col.bg, 0.09 * R);
  box(c, -0.88 * R, -0.75 * R, 1.76 * R, 1.5 * R, 0.3 * R, col.bg);
  const j = flick ? 0.05 * R * Math.sin(s.t * 77) : 0;
  c.save();
  c.translate(j, 0);
  drawFace(c, R, s, side, col.accent, col.bg, col.bg);
  c.restore();
  if (bad) {
    // Interference lines on the screen
    for (let i = 0; i < 3; i++) {
      const y = (((s.t * (1.3 + i * 0.6) + i * 0.4) % 1) * 1.4 - 0.7) * R;
      box(c, -0.85 * R, y, 1.7 * R, 0.06 * R, 0, rgba(col.accent, 0.22));
    }
  }
};

const chestShield = (c: Ctx, at: Pt, H: number, col: StickColors, glitch: number, t: number) => {
  const r = 0.058 * H;
  c.save();
  c.translate(at[0], at[1] - 0.02 * H);
  c.beginPath();
  c.moveTo(0, -r);
  c.quadraticCurveTo(r * 0.5, -r * 0.72, r * 0.9, -r * 0.7);
  c.quadraticCurveTo(r * 0.95, r * 0.55, 0, r * 1.15);
  c.quadraticCurveTo(-r * 0.95, r * 0.55, -r * 0.9, -r * 0.7);
  c.quadraticCurveTo(-r * 0.5, -r * 0.72, 0, -r);
  c.closePath();
  const color = glitch > 0.5 && Math.sin(t * 23) > 0 ? mixHex(col.accent, col.bg, 0.5) : col.accent;
  c.fillStyle = col.bg;
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = 0.014 * H;
  c.stroke();
  line(c, [[-r * 0.38, 0], [-r * 0.08, r * 0.34], [r * 0.42, -r * 0.3]], 0.014 * H, color);
  c.restore();
};

const lanyard = (c: Ctx, sho: Pt, mid: Pt, H: number, dir: number, col: StickColors) => {
  const x = mid[0] + 0.012 * H * dir;
  line(c, [[sho[0], sho[1] + 0.01 * H], [x, mid[1]]], 0.014 * H, col.accent);
  box(c, x - 0.03 * H, mid[1] - 0.005 * H, 0.06 * H, 0.075 * H, 0.01 * H, col.accent, col.bg, 0.01 * H);
  dot(c, [x, mid[1] + 0.022 * H], 0.013 * H, col.bg);
};

export const drawLaptop = (c: Ctx, x: number, y: number, H: number, dir: number, col: StickColors, screen: string) => {
  // Three-quarter view: the base lies flat, the screen stands at the far edge.
  const w = 0.24 * H;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.beginPath();
  c.moveTo(w * 0.2, -0.012 * H);
  c.lineTo(w * 0.42, -0.165 * H);
  c.lineTo(w * 0.62, -0.165 * H);
  c.lineTo(w * 0.42, -0.012 * H);
  c.closePath();
  c.fillStyle = screen;
  c.fill();
  c.strokeStyle = col.text;
  c.lineWidth = 0.014 * H;
  c.lineJoin = "round";
  c.stroke();
  box(c, -w * 0.5, -0.016 * H, w * 0.95, 0.024 * H, 0.008 * H, col.text, col.bg, 0.008 * H);
  c.restore();
};

/** Toolbox, (x, y) is the middle of its base. */
export const drawToolbox = (c: Ctx, x: number, y: number, H: number, col: StickColors) => {
  c.save();
  c.translate(x, y - 0.135 * H);
  c.beginPath();
  c.arc(0, 0.035 * H, 0.04 * H, Math.PI, TAU);
  c.strokeStyle = col.text;
  c.lineWidth = 0.014 * H;
  c.stroke();
  box(c, -0.095 * H, 0.035 * H, 0.19 * H, 0.1 * H, 0.015 * H, col.accent, col.bg, 0.012 * H);
  box(c, -0.095 * H, 0.068 * H, 0.19 * H, 0.014 * H, 0, col.bg);
  box(c, -0.02 * H, 0.06 * H, 0.04 * H, 0.03 * H, 0.004 * H, col.text);
  c.restore();
};

/** Sack on the back. */
const sack = (c: Ctx, [x, y]: Pt, H: number, dir: number, col: StickColors, t: number) => {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.rotate(0.05 * Math.sin(t * 6));
  c.beginPath();
  c.moveTo(0.1 * H, -0.1 * H);
  c.quadraticCurveTo(-0.02 * H, -0.12 * H, -0.12 * H, -0.03 * H);
  c.quadraticCurveTo(-0.24 * H, 0.12 * H, -0.1 * H, 0.19 * H);
  c.quadraticCurveTo(0.06 * H, 0.23 * H, 0.11 * H, 0.1 * H);
  c.quadraticCurveTo(0.13 * H, 0, 0.1 * H, -0.1 * H);
  c.closePath();
  c.fillStyle = mixHex(col.muted, col.bg, 0.55);
  c.fill();
  c.strokeStyle = col.muted;
  c.lineWidth = 0.014 * H;
  c.stroke();
  line(c, [[-0.11 * H, 0.06 * H], [-0.05 * H, 0.13 * H]], 0.012 * H, col.muted);
  c.restore();
};

const drawHold = (c: Ctx, hold: Hold, f: Pt, b: Pt, H: number, dir: number, col: StickColors) => {
  if (hold === "laptop") {
    // Held level between both hands
    const m: Pt = [(f[0] + b[0]) / 2, (f[1] + b[1]) / 2];
    const a = Math.atan2(f[1] - b[1], f[0] - b[0]);
    c.save();
    c.translate(...m);
    c.rotate(dir > 0 ? a : a + Math.PI);
    box(c, -0.17 * H, -0.03 * H, 0.34 * H, 0.03 * H, 0.01 * H, col.text, col.bg, 0.01 * H);
    box(c, -0.15 * H, -0.235 * H, 0.3 * H, 0.2 * H, 0.015 * H, col.panel, col.text, 0.016 * H);
    // The screen shows a crossed-out signal
    c.strokeStyle = col.error;
    c.lineWidth = 0.014 * H;
    c.lineCap = "round";
    for (const r of [0.035, 0.065, 0.095]) {
      c.beginPath();
      c.arc(0, -0.085 * H, r * H, Math.PI * 1.25, Math.PI * 1.75);
      c.stroke();
    }
    dot(c, [0, -0.082 * H], 0.012 * H, col.error);
    line(c, [[-0.075 * H, -0.195 * H], [0.075 * H, -0.065 * H]], 0.03 * H, col.panel);
    line(c, [[-0.075 * H, -0.195 * H], [0.075 * H, -0.065 * H]], 0.014 * H, col.error);
    c.restore();
  } else if (hold === "phone") {
    c.save();
    c.translate(f[0], f[1]);
    c.rotate(0.25 * dir);
    box(c, -0.036 * H, -0.105 * H, 0.072 * H, 0.13 * H, 0.014 * H, col.panel, col.accent, 0.013 * H);
    box(c, -0.02 * H, -0.085 * H, 0.04 * H, 0.012 * H, 2, col.error);
    c.restore();
  } else if (hold === "toolbox") {
    drawToolbox(c, f[0], f[1] + 0.135 * H, H, col);
  } else if (hold === "cup") {
    c.save();
    c.translate(f[0] + 0.02 * H * dir, f[1] - 0.02 * H);
    c.beginPath();
    c.arc(0.04 * H * dir, 0, 0.026 * H, 0, TAU);
    c.strokeStyle = col.accent;
    c.lineWidth = 0.013 * H;
    c.stroke();
    box(c, -0.036 * H, -0.05 * H, 0.072 * H, 0.09 * H, 0.012 * H, col.accent, col.bg, 0.01 * H);
    c.restore();
  } else if (hold === "tape") {
    c.save();
    c.translate(f[0] + 0.03 * H * dir, f[1] - 0.02 * H);
    c.rotate(-0.12 * dir);
    box(c, -0.09 * H, -0.055 * H, 0.18 * H, 0.105 * H, 0.012 * H, mixHex(col.panel, col.panelBorder, 0.2), col.text, 0.013 * H);
    box(c, -0.06 * H, -0.035 * H, 0.12 * H, 0.03 * H, 0.004 * H, col.accent);
    for (const e of [-1, 1]) dot(c, [e * 0.035 * H, 0.022 * H], 0.016 * H, col.text);
    c.restore();
  } else {
    c.save();
    c.translate(f[0] + 0.03 * H * dir, f[1] - 0.03 * H);
    box(c, -0.03 * H, -0.045 * H, 0.06 * H, 0.085 * H, 0.01 * H, col.accent, col.bg, 0.01 * H);
    dot(c, [0, -0.012 * H], 0.014 * H, col.bg);
    c.restore();
  }
};

/* ---------- Marks around the head ---------- */

export const EFFECTS = ["sweat", "exclaim", "question", "stars", "burst"] as const;
/** sweat: sweat drops · exclaim: a "!" · question: a "?" · stars: dizzy · burst: surprise lines around the head. */
export type Effect = (typeof EFFECTS)[number];

export const drawEffect = (c: Ctx, fx: Effect, a: Anchors, u: number, facing: number, col: StickColors) => {
  const [x, y] = a.head;
  const R = a.headR;
  const pop = outBack(clamp(u / 0.22), 2);
  const dir = facing >= 0 ? 1 : -1;
  c.lineCap = "round";
  c.lineJoin = "round";
  if (fx === "sweat") {
    const drop = mixHex(col.accent2, col.text, 0.45);
    for (let i = 0; i < 3; i++) {
      const p = (u * 1.5 + i / 3) % 1;
      const side = i === 1 ? 1 : -1;
      const px = x + side * dir * (1.12 + 0.55 * p) * R;
      const py = y + (-0.75 - 0.7 * p + 1.5 * p * p) * R;
      const r = 0.12 * R * Math.sin(Math.PI * clamp(p * 1.05));
      if (r <= 0.5) continue;
      c.beginPath();
      c.moveTo(px - side * dir * r * 0.4, py - r * 2.1);
      c.quadraticCurveTo(px + r * 1.4, py - r * 0.2, px, py + r);
      c.quadraticCurveTo(px - r * 1.4, py - r * 0.2, px - side * dir * r * 0.4, py - r * 2.1);
      c.fillStyle = drop;
      c.fill();
    }
  } else if (fx === "exclaim") {
    c.save();
    c.translate(x, y - 1.55 * R);
    c.rotate(0.06 * Math.sin(u * 12));
    c.scale(pop, pop);
    line(c, [[0, -0.95 * R], [0, -0.38 * R]], 0.25 * R, col.error);
    dot(c, [0, 0], 0.15 * R, col.error);
    c.restore();
  } else if (fx === "question") {
    c.save();
    c.translate(x + 0.35 * R * dir, y - 1.5 * R);
    c.rotate(0.14 * Math.sin(u * 4));
    c.scale(pop, pop);
    c.strokeStyle = col.text;
    c.lineWidth = 0.18 * R;
    c.beginPath();
    c.arc(0, -0.72 * R, 0.3 * R, Math.PI, Math.PI * 2.35);
    c.quadraticCurveTo(0, -0.42 * R, 0, -0.26 * R);
    c.stroke();
    dot(c, [0, 0.02 * R], 0.12 * R, col.text);
    c.restore();
  } else if (fx === "stars") {
    for (let i = 0; i < 4; i++) {
      const p = u * 4 + (i / 4) * TAU;
      const px = x + Math.cos(p) * 1.05 * R;
      const py = y - 1.2 * R + Math.sin(p) * 0.26 * R;
      const r = (0.17 + 0.05 * Math.sin(p)) * R * pop;
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const q = k % 2 ? r * 0.45 : r;
        const an = -Math.PI / 2 + (k / 10) * TAU + u * 2;
        if (k) c.lineTo(px + Math.cos(an) * q, py + Math.sin(an) * q);
        else c.moveTo(px + Math.cos(an) * q, py + Math.sin(an) * q);
      }
      c.closePath();
      c.fillStyle = col.text;
      c.fill();
    }
  } else {
    const k = clamp(u / 0.35);
    if (k >= 1) return;
    for (let i = 0; i < 9; i++) {
      const an = Math.PI + ((i + 0.5) / 9) * Math.PI;
      const r0 = (1.35 + 0.5 * k) * R;
      line(c, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * (r0 + 0.5 * R * (1 - k)), y + Math.sin(an) * (r0 + 0.5 * R * (1 - k))]], 0.1 * R, rgba(col.text, 1 - k));
    }
  }
};
