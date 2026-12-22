import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPhotos, creditLine, PHOTO_DIM, PHOTO_SCENE_DIM, photoProblems, photoToBackground, scenePhotos } from "../src/lib/photos.ts";
import type { EpisodeScript, Scene } from "../src/types.ts";

const diagram: Scene = { type: "diagram", text: "x", visual: { boxes: ["A"] } };
const photoScene: Scene = { type: "photo", text: "x", visual: { title: "T" } };
const credits = { "old-town.jpg": { url: "https://x/y.jpg", author: "Jane", license: "CC BY 4.0", source: "https://x" } };

test("a short file name points into the episode's photos folder, with defaults", () => {
  assert.deepEqual(photoToBackground("03-travel-hoi-an", "old-town.jpg", diagram), {
    image: "episodes/03-travel-hoi-an/photos/old-town.jpg",
    dim: PHOTO_DIM,
    blur: 0,
    zoom: "in",
    focus: 0.5,
  });
});

test("scenePhotos finds background, box, stop and gallery photos; creditLine merges their credits", () => {
  const scene: Scene = { type: "diagram", text: "x", photo: { src: "./old-town.jpg" }, visual: { boxes: ["A", { label: "B", photo: "b.jpg" }, { label: "C", photo: "old-town.jpg" }] } };
  assert.deepEqual(scenePhotos(scene), ["old-town.jpg", "b.jpg"]);
  assert.deepEqual(scenePhotos({ type: "gallery", text: "x", visual: { items: [{ photo: "g1.jpg" }, { photo: "g2.jpg" }] } }), ["g1.jpg", "g2.jpg"]);
  assert.deepEqual(scenePhotos({ type: "route", text: "x", visual: { stops: [{ label: "A", photo: "r.jpg" }, { label: "B" }] } }), ["r.jpg"]);
  assert.equal(creditLine(["old-town.jpg", "b.jpg"], credits), "Photo: Jane · CC BY 4.0");
  const two = { ...credits, "b.jpg": { url: "u", author: "Ann", license: "CC0", source: "s" } };
  assert.equal(creditLine(["old-town.jpg", "b.jpg"], two), "Photos: Jane · CC BY 4.0 / Ann · CC0");
  assert.equal(creditLine(["none.jpg"], credits), undefined);
});

test("a photo scene is barely darkened; an object keeps its own settings", () => {
  assert.equal((photoToBackground("e", "a.jpg", photoScene) as { dim: number }).dim, PHOTO_SCENE_DIM);
  const bg = photoToBackground("e", { src: "./a.jpg", dim: 0.3, blur: 2, zoom: "out", focus: 0.2 }, diagram) as Record<string, unknown>;
  assert.deepEqual(bg, { image: "episodes/e/photos/a.jpg", dim: 0.3, blur: 2, zoom: "out", focus: 0.2 });
});

test("applyPhotos sets backgrounds, and b-roll keeps priority", () => {
  const script: EpisodeScript = {
    id: "e",
    title: "t",
    scenes: [
      { ...diagram, photo: "a.jpg" },
      { ...diagram, photo: "a.jpg", broll: "clip.mp4" },
      diagram,
    ],
  };
  const out = applyPhotos(script, "e").scenes;
  assert.equal((out[0].background as { image: string }).image, "episodes/e/photos/a.jpg");
  assert.equal(out[1].background, undefined);
  assert.equal(out[2].background, undefined);
});

test("bad declarations are reported", () => {
  assert.deepEqual(photoProblems("ok.jpg"), []);
  assert.equal(photoProblems("../secret.jpg").length, 1);
  assert.equal(photoProblems("clip.mp4").length, 1);
  assert.equal(photoProblems({ src: "a.png", focus: 2, zoom: "sideways", dim: 3 }).length, 3);
  assert.equal(photoProblems(42).length, 1);
});
