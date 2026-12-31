/**
 * The stick figure stage: reads a scene's action script (`visual.actors`, `visual.props`), works out the state at
 * second `t` and draws it. Each figure and prop has a list of `steps`; a step starts at a second or at a phrase
 * in the narration, so the action lines up again by itself once the real voiceover is there.
 */
import { drawEffect, drawFigure, type Anchors, clamp, type Ctx, type Effect, EFFECTS, FACE_NAMES, type FaceName, FACES, type Hold, HOLDS, line, type Look, LOOKS, mix, mixFace, mixHex, mixPose, outBack, POSE_NAMES, poseHand, poseIn, type PoseName, POSES, type Pt, rgba, smooth, stageColors, type StickColors } from "./figure.ts";
import { ITEM_ICONS, type ItemIcon, PROP_FRONT, PROP_KINDS, PROP_STATES, type PropKind, type PropState, PROPS, type StickLabel } from "./props.ts";

/** Seconds from the start of the scene, or a phrase in the narration, optionally plus or minus seconds: "the screen", "the screen +0.4". */
export type StickAt = number | string;

export interface ActorStep {
  at: StickAt;
  pose?: PoseName;
  face?: FaceName;
  /** Walk to this x, taking `move` seconds (default 0.6). */
  x?: number;
  move?: number;
  /** 1 = face right, -1 = face left. */
  facing?: 1 | -1;
  /** Held in the hand; null = put it down. */
  hold?: Hold | null;
  /** Both hands hold on to this point (1080×1920 frame coordinates), e.g. a door handle. */
  grab?: [number, number];
  effect?: Effect;
  /** The robot starts malfunctioning. */
  glitch?: boolean;
  /** Fade out (walk out of sight). */
  hide?: boolean;
}
export interface ActorSpec {
  look: Look;
  x: number;
  /** Default 440px. */
  size?: number;
  steps: ActorStep[];
}
export interface PropStep {
  at: StickAt;
  state?: string;
  /** Slide to this position, taking `move` seconds (default 0.6). */
  x?: number;
  y?: number;
  move?: number;
  locks?: number;
  /** Climb onto the head of figure n (counting from 0) and ride along, taking `move` seconds to get there. */
  on?: number;
}
export interface PropSpec {
  kind: PropKind;
  x: number;
  y?: number;
  size: number;
  label?: string;
  /** Lines of text for board, bubble and calendar; the time for clock and phone. */
  lines?: string[];
  /** What an item shows: key, photo, note, coin, message. */
  icon?: ItemIcon;
  /** desk: turn the laptop screen towards someone standing on the right. */
  flip?: boolean;
  steps?: PropStep[];
}
export interface StickStage {
  actors: ActorSpec[];
  props?: PropSpec[];
}

/** Floor level: figures stand right above the subtitle band. */
export const FLOOR = 1222;
const SIZE = 440;

/** Splits "the screen +0.4" into the phrase and the seconds to add. */
export const parseAt = (at: string): { phrase: string; plus: number } => {
  const m = /^(.*?)\s*([+-]\d+(?:\.\d+)?)$/.exec(at.trim());
  return m ? { phrase: m[1], plus: Number(m[2]) } : { phrase: at.trim(), plus: 0 };
};
/** Finds the second a phrase is spoken; null = not in the narration. */
export type FindCue = (phrase: string) => number | null;

/** Turns `at` into seconds and sorts the steps. A step whose phrase isn't found is skipped (npm run check reports it). */
const timed = <T extends { at: StickAt }>(steps: readonly T[] | undefined, find: FindCue): (T & { s: number })[] =>
  (steps ?? [])
    .flatMap((x) => {
      if (typeof x.at === "number") return [{ ...x, s: x.at }];
      const { phrase, plus } = parseAt(x.at);
      const q = find(phrase);
      return q === null ? [] : [{ ...x, s: Math.max(0, q + plus) }];
    })
    .sort((a, b) => a.s - b.s);

/** Position over time: every step with an x (or y) is one slide, starting from wherever it is now. */
const track = (steps: readonly { s: number; move?: number; v?: number }[], from: number, t: number): { v: number; moving: number; travelled: number } => {
  let v = from;
  let moving = 0;
  let travelled = 0;
  for (const p of steps) {
    if (p.v === undefined || t < p.s) continue;
    const d = Math.max(0.01, p.move ?? 0.6);
    const q = clamp((t - p.s) / d);
    // Ease in and out, but keep the middle almost linear so footsteps match the distance.
    const k = mix(q, smooth(q), 0.6);
    const next = mix(v, p.v, k);
    travelled += Math.abs(next - v);
    if (q < 1) moving = 1;
    v = next;
  }
  return { v, moving, travelled };
};

const lastBefore = <T extends { s: number }>(steps: readonly T[], t: number, has: (x: T) => boolean): T | undefined => {
  let r: T | undefined;
  for (const x of steps) if (x.s <= t && has(x)) r = x;
  return r;
};

const actorAt = (a: ActorSpec, index: number, t: number, find: FindCue) => {
  const steps = timed(a.steps, find);
  const H = a.size ?? SIZE;
  const pos = track(steps.map((s) => ({ s: s.s, move: s.move, v: s.x })), a.x, t);
  const input = (since: number) => ({ u: t - since, t: t + index * 0.83, dist: pos.travelled / H });

  // Pose: blend through every step reached so far; once a step has fully landed it hides the one before.
  let pose = POSES["stand"]({ u: t, t: t + index * 0.83, dist: 0 });
  let poseName: PoseName = "stand";
  let first = true;
  for (const s of steps) {
    if (!s.pose || s.s > t) continue;
    const k = first && s.s <= 0 ? 1 : outBack(clamp((t - s.s) / poseIn(s.pose)), 1.25);
    pose = mixPose(pose, POSES[s.pose](input(s.s)), k);
    poseName = s.pose;
    first = false;
  }
  let face = FACES["neutral"];
  let firstFace = true;
  for (const s of steps) {
    if (!s.face || s.s > t) continue;
    face = mixFace(face, FACES[s.face], firstFace && s.s <= 0 ? 1 : smooth(clamp((t - s.s) / 0.14)));
    firstFace = false;
  }
  let facing = 1;
  for (const s of steps) {
    if (s.facing === undefined || s.s > t) continue;
    facing = mix(facing, s.facing, s.s <= 0 ? 1 : smooth(clamp((t - s.s) / 0.16)));
  }
  // The grip follows the latest pose change: a new pose without `grab` lets go.
  const g = lastBefore(steps, t, (s) => s.pose !== undefined || s.grab !== undefined);
  const fx = lastBefore(steps, t, (s) => s.effect !== undefined || s.pose !== undefined || s.face !== undefined);
  const hold = lastBefore(steps, t, (s) => s.hold !== undefined)?.hold ?? undefined;
  const hide = lastBefore(steps, t, (s) => s.hide === true);
  return {
    pose, face, facing, H, x: pos.v, poseName, hold,
    hand: poseHand(poseName),
    grab: g?.grab ? { at: g.grab as Pt, k: smooth(clamp((t - g.s) / 0.18)) } : undefined,
    effect: fx?.effect ? { name: fx.effect, u: t - fx.s } : undefined,
    glitch: lastBefore(steps, t, (s) => s.glitch !== undefined)?.glitch ? 1 : 0,
    alpha: hide ? 1 - clamp((t - hide.s) / 0.35) : 1,
    // Shrinks a little while walking out of sight.
    away: hide ? smooth(clamp((t - hide.s) / 0.45)) : 0,
  };
};

const propAt = (p: PropSpec, t: number, find: FindCue): PropState & { ride?: { on: number; k: number } } => {
  const steps = timed(p.steps, find);
  const x = track(steps.map((s) => ({ s: s.s, move: s.move, v: s.x })), p.x, t);
  const y = track(steps.map((s) => ({ s: s.s, move: s.move, v: s.y })), p.y ?? FLOOR, t);
  let heading = 0;
  let from: Pt = [p.x, p.y ?? FLOOR];
  for (const s of steps) {
    if (s.s > t || (s.x === undefined && s.y === undefined)) continue;
    const to: Pt = [s.x ?? from[0], s.y ?? from[1]];
    const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const turn = Math.atan2(Math.sin(a - heading), Math.cos(a - heading));
    heading += turn * smooth(clamp((t - s.s) / 0.12));
    from = to;
  }
  const ride = lastBefore(steps, t, (s) => s.on !== undefined);
  let state = PROP_STATES[p.kind][0];
  let prev = state;
  let since = -9;
  let locks = 0;
  for (const s of steps) {
    if (s.s > t) continue;
    if (s.locks !== undefined) {
      locks = s.locks;
      since = s.s;
    }
    if (s.state !== undefined) {
      prev = state;
      state = s.state;
      since = s.s;
    }
  }
  return { x: x.v, y: y.v, size: p.size, state, prev, u: t - since, locks, moving: Math.max(x.moving, y.moving), heading, label: p.label, lines: p.lines, icon: p.icon, flip: p.flip, t,
    ride: ride?.on === undefined ? undefined : { on: ride.on, k: smooth(clamp((t - ride.s) / (ride.move ?? 0.4))) },
  };
};

export interface StageInput {
  /** Seconds from the start of the scene. */
  t: number;
  stage: StickStage;
  find: FindCue;
  colors: StickColors;
}

/** Draws the whole stage at second `t` and returns the text labels, to be set in the style's font. */
export const drawStage = (c: Ctx, input: StageInput): StickLabel[] => {
  const col = input.colors;
  // Stage light and floor
  const g = c.createRadialGradient(500, FLOOR - 260, 60, 500, FLOOR - 260, 760);
  g.addColorStop(0, rgba(col.accent, 0.1));
  g.addColorStop(1, rgba(col.accent, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  line(c, [[-20, FLOOR + 6], [1100, FLOOR + 6]], 6, mixHex(col.panelBorder, col.muted, 0.25));
  return drawActorsAndProps(c, input);
};

/** Only the figures and props, without the light and the floor. */
export const drawActorsAndProps = (c: Ctx, { t, stage, find, colors }: StageInput): StickLabel[] => {
  const col = stageColors(colors);
  const labels: StickLabel[] = [];
  const props = (stage.props ?? []).map((p) => ({ kind: p.kind, s: propAt(p, t, find) }));
  for (const p of props) if (!PROP_FRONT[p.kind]) PROPS[p.kind](c, p.s, col, labels);
  const effects: (() => void)[] = [];
  const heads: Anchors[] = [];
  stage.actors.forEach((a, i) => {
    const s = actorAt(a, i, t, find);
    if (s.alpha <= 0) return;
    c.save();
    c.globalAlpha = s.alpha;
    const at: Anchors = drawFigure(c, {
      x: s.x, y: FLOOR - s.away * 26, size: s.H * (1 - 0.3 * s.away), facing: s.facing, pose: s.pose, face: s.face, hand: s.hand,
      look: a.look, hold: s.hold ?? undefined, grab: s.grab, glitch: s.glitch, t: t + i * 0.83, seed: i,
    }, col);
    c.restore();
    heads[i] = at;
    if (s.effect && s.alpha === 1) {
      const e = s.effect;
      effects.push(() => drawEffect(c, e.name, at, e.u, s.facing, col));
    }
  });
  for (const p of props) {
    if (!PROP_FRONT[p.kind]) continue;
    const { ride } = p.s;
    const h = ride && heads[ride.on];
    // Sits on the back corner of the head and moves with the figure.
    const s = h ? { ...p.s, x: mix(p.s.x, h.head[0] + h.headR * 0.62, ride.k), y: mix(p.s.y, h.head[1] - h.headR * 1.0, ride.k) } : p.s;
    PROPS[p.kind](c, s, col, labels);
  }
  for (const e of effects) e();
  return labels;
};

/** Problems in an action script, for npm run check. Empty = fine. */
export const stageProblems = (s: StickStage | undefined, find: FindCue): string[] => {
  const out: string[] = [];
  const oneOf = (who: string, what: string, v: string | null | undefined, list: readonly string[]) => {
    if (v !== undefined && v !== null && !list.includes(v)) out.push(`${who}: ${what} "${v}" doesn't exist. Use one of: ${list.join(", ")}.`);
  };
  const checkAt = (who: string, at: StickAt) => {
    if (typeof at === "string" && find(parseAt(at).phrase) === null) out.push(`${who}: "${parseAt(at).phrase}" isn't in the narration, so this step would be skipped.`);
  };
  if (!s?.actors?.length) return ["a stick scene needs at least one figure in visual.actors."];
  s.actors.forEach((a, i) => {
    const who = `figure ${i + 1}`;
    oneOf(who, "look", a.look, LOOKS);
    for (const x of a.steps ?? []) {
      checkAt(who, x.at);
      oneOf(who, "pose", x.pose, POSE_NAMES);
      oneOf(who, "face", x.face, FACE_NAMES);
      oneOf(who, "hold", x.hold, HOLDS);
      oneOf(who, "effect", x.effect, EFFECTS);
    }
  });
  (s.props ?? []).forEach((p, i) => {
    const who = `prop ${i + 1} (${p.kind})`;
    oneOf(who, "kind", p.kind, PROP_KINDS);
    oneOf(who, "icon", p.icon, ITEM_ICONS);
    for (const x of p.steps ?? []) {
      checkAt(who, x.at);
      oneOf(who, "state", x.state, PROP_STATES[p.kind] ?? []);
    }
  });
  return out;
};
