/**
 * Quick check of script.json before generating the voiceover (costs no credits):
 *   npm run check -- 01-knight-capital
 */
import { ICON_NAMES, isIconName } from "../src/icons.ts";
import { diagramLayout } from "../src/layout.ts";
import { boxTextFit } from "../src/lib/textFit.ts";
import { BROLL_DIR, brollPath, brollProblems } from "../src/lib/broll.ts";
import { PHOTO_DIR, photoPath, photoProblems, scenePhotos } from "../src/lib/photos.ts";
import { gridLayout } from "../src/layout.ts";
import { gridTextFit } from "../src/lib/textFit.ts";
import { tokenize } from "../src/lib/captions.ts";
import { findCue } from "../src/lib/cues.ts";
import { stageProblems } from "../src/scenes/stick/stage.ts";
import { BACKGROUNDS } from "../src/styles/check.ts";
import { isStyleName, STYLES } from "../src/styles/index.ts";
import { SCENE_TYPES, type BoxSpec } from "../src/types.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { episodeDir, readScript } from "./lib.ts";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm run check -- <episode-slug>");
  process.exit(1);
}
const s = readScript(slug);
const errors: string[] = [];
const warns: string[] = [];
const label = (b: BoxSpec) => (typeof b === "string" ? b : b.label);
/** Estimated speaking rate: about 2.5 words/second for English narration. */
const WPS = 2.5;

/** Reports icon names not found in src/icons.ts, with a few similar names. */
const checkIcon = (at: string, where: string, name: unknown) => {
  if (name === undefined) return;
  if (isIconName(name)) return;
  const q = String(name).toLowerCase();
  const near = ICON_NAMES.filter((n) => q.split(/[-_\s]+/).some((part) => part.length > 2 && (n.includes(part) || (n.length > 2 && part.includes(n))))).slice(0, 6);
  errors.push(
    `${at}: ${where} icon "${String(name)}" is not in the icon set (src/icons.ts), so the scene will have no icon.` +
      (near.length ? ` Close matches: ${near.join(", ")}.` : ""),
  );
};

/** Reports a missing video file (background or b-roll). Only a warning, since clips aren't in the repo and another machine may not have them yet. */
const checkVideoFile = (at: string, what: string, pathInPublic: string) => {
  if (!existsSync(join(process.cwd(), "public", pathInPublic)))
    warns.push(`${at}: ${what} public/${pathInPublic} is missing; rendering will fail until the file is in place.`);
};
if (s.style !== undefined && !isStyleName(s.style))
  errors.push(`Top of file: style "${String(s.style)}" is unknown, so the episode will use the channel default. Styles: ${Object.keys(STYLES).join(", ")} (src/styles/).`);

/** Reports code-drawn background names that don't exist (they would render as a plain background). */
const checkBackgroundName = (at: string, bg: unknown) => {
  if (typeof bg === "string" && !BACKGROUNDS.includes(bg))
    errors.push(`${at}: background "${bg}" is unknown, it will render plain. Use one of: ${BACKGROUNDS.join(", ")}, or { "video": ... }.`);
};
checkBackgroundName("Top of file", s.background);
if (typeof s.background === "object" && s.background && "video" in s.background) checkVideoFile("Top of file", "background video", s.background.video);

/** Photo files that aren't downloaded yet, reported once at the end. */
const missingPhotos = new Set<string>();
const usedPhotos = new Set<string>();

let total = 0;
s.scenes.forEach((sc, i) => {
  const at = `Scene ${i + 1} (${sc.type})`;
  if (sc.broll !== undefined) {
    const problems = brollProblems(sc.broll);
    problems.forEach((p) => errors.push(`${at}: ${p}`));
    if (!problems.length) {
      const src = typeof sc.broll === "string" ? sc.broll : sc.broll.src;
      checkVideoFile(at, "b-roll", brollPath(slug, src));
    }
    if (sc.background !== undefined) warns.push(`${at}: has both broll and background; the scene will use broll.`);
  } else if (typeof sc.background === "string") {
    checkBackgroundName(at, sc.background);
  } else if (sc.photo !== undefined) {
    const problems = photoProblems(sc.photo);
    problems.forEach((p) => errors.push(`${at}: ${p}`));
    if (sc.background !== undefined) warns.push(`${at}: has both photo and background; the scene will use the photo.`);
  } else if (typeof sc.background === "object" && sc.background && "video" in sc.background) {
    checkVideoFile(at, "background video", sc.background.video);
  }
  if (sc.type === "photo") {
    if (!sc.photo && !sc.broll) errors.push(`${at}: a photo scene needs "photo": "<file in ${PHOTO_DIR}/>" (or "broll").`);
    if (!sc.visual?.title?.trim()) errors.push(`${at}: a photo scene needs visual.title.`);
  }
  // Every photo the scene shows (background, thumbnails, gallery, route pins).
  for (const src of scenePhotos(sc)) {
    const problems = photoProblems(src);
    if (problems.length) {
      problems.forEach((p) => errors.push(`${at}: ${p}`));
      continue;
    }
    usedPhotos.add(src);
    if (!existsSync(join(process.cwd(), "public", photoPath(slug, src)))) missingPhotos.add(src);
    if (!s.photos?.[src]) warns.push(`${at}: photo "${src}" has no entry in "photos" at the top of the file, so it has no on-screen credit and npm run photos can't download it.`);
  }
  if (!sc.text?.trim()) errors.push(`${at}: missing narration.`);
  if (JSON.stringify(sc).includes("TODO")) warns.push(`${at}: still has TODO placeholders (from npm run new:episode).`);
  for (const sentence of sc.text.split(/(?<=[.!?])\s+/)) {
    const n = tokenize(sentence).length;
    if (n >= 20) warns.push(`${at}: sentence has ${n} words (keep it under 20): "${sentence}"`);
  }
  const secs = tokenize(sc.text).length / WPS;
  total += secs;
  if (sc.type === "hook" && secs > 3.5) warns.push(`${at}: hook is about ${secs.toFixed(1)}s, aim for about 3s.`);
  if (!(SCENE_TYPES as readonly string[]).includes(sc.type)) {
    errors.push(`${at}: invalid type, must be ${SCENE_TYPES.join(" | ")} (this scene will render empty).`);
    return;
  }
  if (sc.type === "hook" && typeof sc.visual?.counter?.to !== "number" && !sc.visual?.headline?.trim())
    errors.push(`${at}: hook needs visual.counter.to (a number) or visual.headline (text).`);
  if (sc.type === "hook" && sc.visual?.highlight && sc.visual.headline && !sc.visual.headline.toLowerCase().includes(sc.visual.highlight.toLowerCase()))
    warns.push(`${at}: highlight "${sc.visual.highlight}" is not in the headline, so nothing is colored.`);
  if (sc.type === "list") {
    const items = sc.visual?.items;
    if (!Array.isArray(items) || !items.length) errors.push(`${at}: a list needs visual.items: [{ "label": "...", "sub": "..." }].`);
    else {
      if (items.length > 4) warns.push(`${at}: only the first 4 list items are drawn.`);
      items.forEach((it, k) => {
        if (!it?.label?.trim()) errors.push(`${at}: list item ${k + 1} is missing a label.`);
        checkIcon(at, `list item ${k + 1}`, it?.icon);
      });
      const { reveal, active } = sc.visual;
      if (reveal !== undefined && (reveal < 1 || reveal > items.length)) errors.push(`${at}: reveal must be from 1 to ${items.length}.`);
      if (active !== undefined && (active < 0 || active >= (reveal ?? items.length))) errors.push(`${at}: active must point at a visible item (0 to ${(reveal ?? items.length) - 1}).`);
    }
  }
  if (sc.type === "vocab" && (!sc.visual?.word?.trim() || !sc.visual?.meaning?.trim())) errors.push(`${at}: a vocab card needs visual.word and visual.meaning.`);
  if (sc.type === "quiz") {
    const { question, options, answer } = sc.visual ?? {};
    if (!question?.trim()) errors.push(`${at}: a quiz needs visual.question (write ___ for the blank).`);
    if (!Array.isArray(options) || options.length < 2 || options.length > 4) errors.push(`${at}: a quiz needs 2 to 4 options.`);
    else if (typeof answer !== "number" || answer < 0 || answer >= options.length) errors.push(`${at}: answer must be the index of the right option (0 to ${options.length - 1}).`);
  }
  if (sc.type === "compare" && (!sc.visual?.wrong?.trim() || !sc.visual?.right?.trim())) errors.push(`${at}: compare needs visual.wrong and visual.right.`);
  if (sc.type === "stick") {
    // One fake second per word: only whether a phrase is in the narration matters here.
    const spoken = tokenize(sc.text).map((text, k) => ({ text, start: k, end: k + 1 }));
    stageProblems(sc.visual, (phrase) => findCue(spoken, phrase, 0, spoken.length)).forEach((p) => errors.push(`${at}: ${p}`));
  }
  if (sc.type === "hook") checkIcon(at, "visual", sc.visual?.icon);
  if (sc.type === "diagram" && !Array.isArray(sc.visual?.boxes)) {
    errors.push(`${at}: diagram is missing visual.boxes (rendering will fail).`);
    return;
  }
  if (sc.type === "diagram") {
    const labels = sc.visual.boxes.map(label);
    sc.visual.boxes.forEach((b) => typeof b !== "string" && checkIcon(at, `box "${b.label}"`, b.icon));
    if (labels.length === 0) errors.push(`${at}: boxes is empty.`);
    const grid = sc.visual.layout === "grid";
    if (sc.visual.layout !== undefined && !["stack", "grid"].includes(sc.visual.layout)) errors.push(`${at}: layout must be "stack" or "grid".`);
    if (labels.length > (grid ? 4 : 5)) warns.push(`${at}: only the first ${grid ? 4 : 5} boxes are drawn${grid ? " in a grid" : ""}.`);
    if (grid) {
      const g = gridLayout(Math.min(4, labels.length), !!sc.visual.timeline?.marks?.length, !!sc.visual.note);
      sc.visual.boxes.slice(0, 4).forEach((b) => {
        if (gridTextFit(label(b), typeof b === "string" ? undefined : b.sub, g.cardW).overflow)
          warns.push(`${at}: card "${label(b)}" has a long label or subline that may not fit; shorten it.`);
      });
    }
    // Long label/subline: the template shrinks or wraps it automatically; report it so you know before rendering.
    const shown = grid ? [] : sc.visual.boxes.slice(0, 5);
    const { boxW, boxH } = diagramLayout(shown.length, !!sc.visual.timeline?.marks?.length, !!sc.visual.note);
    shown.forEach((b) => {
      const sub = typeof b === "string" ? undefined : b.sub;
      const icon = typeof b !== "string" && isIconName(b.icon);
      const fit = boxTextFit({ label: label(b), sub, icon, boxW, boxH });
      const name = `box "${label(b)}"`;
      if (fit.overflow) errors.push(`${at}: ${name} is too long and overflows even at the smallest size. Shorten the label or subline.`);
      else if (fit.labelWrap) warns.push(`${at}: ${name} is long; the label will wrap to two lines and shrink (${Math.round(fit.scale * 100)}%). Consider shortening it.`);
      else if (fit.scale < 0.85) warns.push(`${at}: ${name} is long; the text will shrink to ${Math.round(fit.scale * 100)}%.`);
    });
    for (const key of ["error", "highlight"] as const) {
      const v = sc.visual[key];
      if (v && !labels.includes(v)) errors.push(`${at}: ${key} "${v}" does not match any box label (${labels.join(", ")}).`);
    }
    const tl = sc.visual.timeline;
    if (tl && (tl.active < 0 || tl.active >= tl.marks.length)) errors.push(`${at}: timeline.active is out of range.`);
  }
  if (sc.type === "gallery") {
    const items = sc.visual?.items;
    if (!Array.isArray(items) || items.length < 2 || items.length > 4) errors.push(`${at}: a gallery needs 2 to 4 items, each { "photo": "file.jpg", "caption": "..." }.`);
    (items ?? []).forEach((it, k) => !it?.photo && errors.push(`${at}: gallery item ${k + 1} is missing "photo".`));
    const tl = sc.visual?.timeline;
    if (tl && (tl.active < 0 || tl.active >= tl.marks.length)) errors.push(`${at}: timeline.active is out of range.`);
  }
  if (sc.type === "route") {
    const stops = sc.visual?.stops;
    if (!Array.isArray(stops) || stops.length < 2 || stops.length > 5) errors.push(`${at}: a route needs 2 to 5 stops, each { "label": "...", "icon" or "photo" }.`);
    (stops ?? []).forEach((st, k) => {
      if (!st?.label?.trim()) errors.push(`${at}: route stop ${k + 1} is missing a label.`);
      checkIcon(at, `stop "${st?.label}"`, st?.icon);
    });
    checkIcon(at, "vehicle", sc.visual?.vehicle);
  }
  if ((sc.type === "lesson" || sc.type === "recap") && !sc.visual.question?.trim()) errors.push(`${at}: missing the closing question.`);
  if (sc.type === "lesson" || sc.type === "recap")
    (sc.visual.checklist ?? []).forEach((it, k) => {
      if (typeof it === "string") return;
      if (!it.text?.trim()) errors.push(`${at}: checklist line ${k + 1} is missing text.`);
      checkIcon(at, `checklist line ${k + 1}`, it.icon);
    });
});

const capPath = join(episodeDir(slug), "captions.json");
if (existsSync(capPath)) {
  const cap = JSON.parse(readFileSync(capPath, "utf8"));
  if (cap.scenes?.length !== s.scenes.length)
    errors.push(`captions.json has ${cap.scenes?.length} scenes but the script has ${s.scenes.length}: the voiceover is out of date, run npm run tts again.`);
}
const brollCount = s.scenes.filter((sc) => sc.broll !== undefined).length;
if (brollCount) console.log(`B-roll: ${brollCount} scenes, files go in public/episodes/${slug}/${BROLL_DIR}/`);
if (s.scenes[0]?.type !== "hook") warns.push("The first scene should be a hook.");
if (!["lesson", "recap"].includes(s.scenes[s.scenes.length - 1]?.type)) warns.push("The last scene should be a lesson or recap (checklist + question).");
if (total < 55 || total > 90) warns.push(`Estimated duration ${total.toFixed(0)}s, target 60–90s.`);
const unopened = (s.sources ?? []).filter((x) => !x.opened);
if (!s.unverified && unopened.length) errors.push(`${unopened.length} sources are not opened yet, but the episode is not marked unverified.`);
if (!s.sources?.length) warns.push("No sources listed.");
if (missingPhotos.size)
  warns.push(`${missingPhotos.size} photo(s) not downloaded yet (${[...missingPhotos].join(", ")}); rendering fails until they are. Run: npm run photos -- ${slug}`);
for (const [file, c] of Object.entries(s.photos ?? {})) {
  if (!c?.url || !c?.author || !c?.license || !c?.source) errors.push(`photos."${file}" needs url, author, license and source.`);
  if (!usedPhotos.has(file)) warns.push(`photos."${file}" is listed but no scene uses it.`);
}

console.log(`${s.title}: ${s.scenes.length} scenes, about ~${total.toFixed(0)}s${s.unverified ? " · DRAFT" : ""}`);
warns.forEach((w) => console.log(`  ! ${w}`));
errors.forEach((e) => console.log(`  ✗ ${e}`));
if (errors.length) process.exit(1);
console.log(errors.length || warns.length ? "No blocking errors." : "OK.");
