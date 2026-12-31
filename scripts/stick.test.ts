import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { estimateWords, resolveTiming } from "../src/lib/captions.ts";
import { findCue } from "../src/lib/cues.ts";
import { type Ctx, EFFECTS, FACE_NAMES, HOLDS, LOOKS, POSE_NAMES, stageColors } from "../src/scenes/stick/figure.ts";
import { ITEM_ICONS, PROP_KINDS, PROP_STATES } from "../src/scenes/stick/props.ts";
import { drawStage, parseAt, stageProblems, type StickStage } from "../src/scenes/stick/stage.ts";
import { resolveStyle, STYLES } from "../src/styles/index.ts";
import type { EpisodeScript, StickScene } from "../src/types.ts";

/** Fake canvas that records every drawing call. */
const record = (stage: StickStage, t: number, find: (p: string) => number | null = () => null, style?: string) => {
  const ops: unknown[][] = [];
  const ctx = new Proxy({}, {
    get: (_, k) => (...a: unknown[]) => {
      ops.push([String(k), ...a]);
      return String(k).startsWith("create") ? { addColorStop: () => undefined } : undefined;
    },
    set: (_, k, v) => (ops.push(["=", String(k), v]), true),
  }) as unknown as Ctx;
  drawStage(ctx, { t, stage, find, colors: resolveStyle(style).colors });
  return ops;
};
const valid = (ops: unknown[][], what: string) => {
  for (const op of ops)
    for (const v of op) {
      assert.ok(typeof v !== "number" || Number.isFinite(v), `${what}: ${String(op[0])} got NaN or infinity`);
      assert.ok(typeof v !== "string" || !v.includes("NaN"), `${what}: broken color ${String(v)}`);
    }
};

test("a cue is a phrase, optionally plus or minus seconds", () => {
  assert.deepEqual(parseAt("the screen"), { phrase: "the screen", plus: 0 });
  assert.deepEqual(parseAt("the screen +0.4"), { phrase: "the screen", plus: 0.4 });
  assert.deepEqual(parseAt("the screen -1"), { phrase: "the screen", plus: -1 });
});

test("findCue ignores case and punctuation, and only looks inside the scene", () => {
  const words = [["Then", 0], ["the", 1], ["Screen,", 2], ["dies.", 3], ["The", 5], ["screen", 6]].map(([text, start]) => ({ text: text as string, start: start as number, end: (start as number) + 0.5 }));
  assert.equal(findCue(words, "the screen", 0, 4), 1);
  assert.equal(findCue(words, "the screen", 4, 8), 1);
  assert.equal(findCue(words, "dies", 4, 8), null);
  assert.equal(findCue(words, "", 0, 8), null);
});

test("every pose and face draws, and the same second gives the same picture", () => {
  for (const pose of POSE_NAMES)
    for (const face of FACE_NAMES)
      for (const t of [0, 0.1, 1.3]) {
        const stage: StickStage = { actors: [{ look: "engineer", x: 300, steps: [{ at: 0.05, pose, face, x: 500, facing: -1 }] }] };
        const a = record(stage, t);
        valid(a, `${pose}/${face} t=${t}`);
        assert.equal(JSON.stringify(a), JSON.stringify(record(stage, t)));
      }
});

test("every character, held item and prop state draws in every style", () => {
  for (const style of Object.keys(STYLES)) {
    for (const look of LOOKS)
      for (const hold of HOLDS) valid(record({ actors: [{ look, x: 300, steps: [{ at: 0, hold }] }] }, 0.4, undefined, style), `${style} ${look}/${hold}`);
    for (const kind of PROP_KINDS)
      for (const state of PROP_STATES[kind])
        for (const t of [0, 0.2, 2.5]) {
          const props = [{ kind, x: 500, y: 600, size: 300, lines: ["8:05", "B"], steps: [{ at: 0.1, state }] }];
          valid(record({ actors: [{ look: "engineer", x: 100, steps: [] }], props }, t, undefined, style), `${style} ${kind}/${state} t=${t}`);
        }
  }
});

test("an ordinary prop doesn't look like an error in a style with a reddish second color", () => {
  const { accent2, muted } = STYLES.travel.colors;
  assert.equal(stageColors(STYLES.travel.colors).accent2, muted);
  assert.equal(stageColors({ ...STYLES.travel.colors, accent2: "#4AA8FF" }).accent2, "#4AA8FF");
  assert.notEqual(accent2, muted);
});

test("wrong pose names, states and phrases are reported", () => {
  const bad = {
    actors: [{ look: "engineer", x: 1, steps: [{ at: "not there", pose: "fly" }] }],
    props: [{ kind: "clock", x: 1, size: 1, steps: [{ at: 0, state: "melted" }] }],
  } as unknown as StickStage;
  assert.equal(stageProblems(bad, () => null).length, 3);
  assert.equal(stageProblems(undefined, () => null).length, 1);
});

test("stick scenes in every episode have a valid action script and draw from start to end", () => {
  for (const slug of readdirSync("public/episodes")) {
    const file = `public/episodes/${slug}/script.json`;
    if (!existsSync(file)) continue;
    const script = JSON.parse(readFileSync(file, "utf8")) as EpisodeScript;
    const { scenes } = resolveTiming(script, null);
    const words = estimateWords(scenes);
    for (const { scene, start, end } of scenes) {
      if (scene.type !== "stick") continue;
      const find = (p: string) => findCue(words, p, start, end);
      assert.deepEqual(stageProblems(scene.visual, find), [], `${slug}: ${scene.text}`);
      for (let t = 0; t < end - start; t += 0.1) valid(record(scene.visual, t, find, script.style), `${slug} t=${t.toFixed(1)}`);
    }
  }
});

for (const [file, heading, next] of [["README.md", "### Stick figures", "### Illustration icons"], ["README.vi.md", "### Người que", "### Icon minh hoạ"]] as const)
  test(`${file} lists every name, and its example works`, () => {
    const readme = readFileSync(file, "utf8");
    assert.ok(readme.includes(heading) && readme.includes(next));
    const part = readme.slice(readme.indexOf(heading), readme.indexOf(next));
    for (const name of [...LOOKS, ...POSE_NAMES, ...FACE_NAMES, ...HOLDS, ...EFFECTS, ...PROP_KINDS, ...ITEM_ICONS]) assert.ok(part.includes(`\`${name}\``), `missing "${name}"`);
    for (const kind of PROP_KINDS)
      for (const state of PROP_STATES[kind].filter((x) => !/-[23]$/.test(x)))
        assert.ok(part.split("\n").some((l) => l.startsWith(`| \`${kind}\``) && l.includes(`\`${state}\``)), `missing state ${kind}/${state}`);
    const example = JSON.parse(part.slice(part.indexOf("```jsonc") + 8, part.lastIndexOf("```"))) as StickScene;
    const words = estimateWords([{ scene: example, start: 0, end: 5 }]);
    const find = (p: string) => findCue(words, p, 0, 5);
    assert.deepEqual(stageProblems(example.visual, find), []);
    for (let t = 0; t < 5; t += 0.25) valid(record(example.visual, t, find), `example t=${t}`);
  });
