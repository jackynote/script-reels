import assert from "node:assert/strict";
import { test } from "node:test";
import { alignmentToCaptions, alignmentToWords, chunkWords, emphasizedWords, tokenize } from "../src/lib/captions.ts";

/** Builds a fake alignment: 0.05s per character, like an ElevenLabs response. */
const fakeAlignment = (text: string) => {
  const characters = [...text];
  return {
    characters,
    character_start_times_seconds: characters.map((_, i) => i * 0.05),
    character_end_times_seconds: characters.map((_, i) => (i + 1) * 0.05),
  };
};

test("tokenize drops v3 audio tags", () => {
  assert.deepEqual(tokenize("[pause] System  went down."), ["System", "went", "down."]);
});

test("groups characters into words", () => {
  const words = alignmentToWords(fakeAlignment("Lost 440 million"));
  assert.deepEqual(words.map((w) => w.text), ["Lost", "440", "million"]);
  assert.equal(words[1].start, 0.25);
  assert.ok(Math.abs(words[1].end - 0.4) < 1e-9);
});

test("keeps accented characters inside words", () => {
  const words = alignmentToWords(fakeAlignment("Café in Hội An"));
  assert.deepEqual(words.map((w) => w.text), ["Café", "in", "Hội", "An"]);
});

test("splits timings by scene", () => {
  const scenes = ["45 minutes.", "[excited] All money gone."];
  const c = alignmentToCaptions(fakeAlignment(scenes.join(" ")), scenes);
  assert.equal(c.words.length, 5);
  assert.equal(c.scenes[0].start, 0);
  assert.equal(c.scenes[1].start, c.words[2].start);
  assert.equal(c.scenes[1].end, c.durationInSeconds);
});

test("chunkWords breaks lines at punctuation", () => {
  const words = alignmentToWords(fakeAlignment("One two. Three four five"));
  const lines = chunkWords(words);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].words.map((w) => w.text).join(" "), "One two.");
});

test("emphasizedWords marks whole keyword phrases within their scene only", () => {
  const w = (text: string, start: number) => ({ text, start, end: start + 0.2 });
  const words = [w("People", 0), w("say", 0.3), w("fewer", 0.6), w("people,", 0.9), w("fewer", 2.1)];
  const marked = emphasizedWords(words, [
    { start: 0, end: 2, keywords: ["fewer people"] },
    { start: 2, end: 3 },
  ]);
  assert.deepEqual(
    words.filter((x) => marked.has(x)).map((x) => x.text),
    ["fewer", "people,"],
  );
});
