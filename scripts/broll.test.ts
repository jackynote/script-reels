import assert from "node:assert/strict";
import { test } from "node:test";
import { applyBroll, BROLL_BLUR, BROLL_DIM, brollProblems, brollToBackground } from "../src/lib/broll.ts";
import type { EpisodeScript } from "../src/types.ts";

test("a short file name points into the episode's broll folder and uses the default dim and blur", () => {
  assert.deepEqual(brollToBackground("01-knight-capital", "server-room.mp4"), {
    video: "episodes/01-knight-capital/broll/server-room.mp4",
    dim: BROLL_DIM,
    blur: BROLL_BLUR,
  });
});

test("an object keeps from, dim and blur", () => {
  assert.deepEqual(brollToBackground("01-knight-capital", { src: "./keyboard.mov", from: 2.5, dim: 0.7, blur: 0 }), {
    video: "episodes/01-knight-capital/broll/keyboard.mov",
    dim: 0.7,
    blur: 0,
    from: 2.5,
  });
});

test("only scenes with broll change background, and broll wins over background", () => {
  const script: EpisodeScript = {
    id: "x",
    title: "x",
    scenes: [
      { type: "signature", text: "a" },
      { type: "signature", text: "b", background: "logs", broll: "a.mp4" },
      { type: "signature", text: "c", background: "grid" },
    ],
  };
  const out = applyBroll(script, "ep");
  assert.equal(out.scenes[0].background, undefined);
  assert.deepEqual(out.scenes[1].background, { video: "episodes/ep/broll/a.mp4", dim: BROLL_DIM, blur: BROLL_BLUR });
  assert.equal(out.scenes[2].background, "grid");
});

test("reports invalid declarations", () => {
  assert.deepEqual(brollProblems("ok.mp4"), []);
  assert.deepEqual(brollProblems({ src: "ok.webm", from: 1, dim: 0.4, blur: 2 }), []);
  assert.equal(brollProblems("image.png").length, 1);
  assert.equal(brollProblems("../x.mp4").length, 1);
  assert.equal(brollProblems("https://example.com/x.mp4").length, 1);
  assert.equal(brollProblems({ src: "" }).length, 1);
  assert.equal(brollProblems({ src: "a.mp4", dim: 2, from: -1 }).length, 2);
  assert.equal(brollProblems(42).length, 1);
});
