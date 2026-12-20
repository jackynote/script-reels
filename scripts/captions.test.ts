import assert from "node:assert/strict";
import { test } from "node:test";
import { alignmentToCaptions, alignmentToWords, chunkWords, tokenize } from "../src/lib/captions.ts";

/** Builds a fake alignment: 0.05s per character, like an ElevenLabs response. */
const fakeAlignment = (text: string) => {
  const characters = [...text];
  return {
    characters,
    character_start_times_seconds: characters.map((_, i) => i * 0.05),
    character_end_times_seconds: characters.map((_, i) => (i + 1) * 0.05),
  };
};

test("tokenize bỏ audio tag của v3", () => {
  assert.deepEqual(tokenize("[pause] Sập  hệ thống."), ["Sập", "hệ", "thống."]);
});

test("gộp ký tự thành từ, giữ dấu tiếng Việt", () => {
  const words = alignmentToWords(fakeAlignment("Mất 440 triệu"));
  assert.deepEqual(words.map((w) => w.text), ["Mất", "440", "triệu"]);
  assert.equal(words[1].start, 0.2);
  assert.ok(Math.abs(words[1].end - 0.35) < 1e-9);
});

test("chia mốc thời gian theo cảnh", () => {
  const scenes = ["45 phút.", "[excited] Mất sạch tiền."];
  const c = alignmentToCaptions(fakeAlignment(scenes.join(" ")), scenes);
  assert.equal(c.words.length, 5);
  assert.equal(c.scenes[0].start, 0);
  assert.equal(c.scenes[1].start, c.words[2].start);
  assert.equal(c.scenes[1].end, c.durationInSeconds);
});

test("chunkWords ngắt dòng ở dấu câu", () => {
  const words = alignmentToWords(fakeAlignment("Một hai. Ba bốn năm"));
  const lines = chunkWords(words);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].words.map((w) => w.text).join(" "), "Một hai.");
});
