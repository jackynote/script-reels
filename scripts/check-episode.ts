/**
 * Quick check of script.json before generating the voiceover (costs no credits):
 *   npm run check -- 01-knight-capital
 */
import { ICON_NAMES, isIconName } from "../src/icons.ts";
import { diagramLayout } from "../src/layout.ts";
import { boxTextFit } from "../src/lib/textFit.ts";
import { BROLL_DIR, brollPath, brollProblems } from "../src/lib/broll.ts";
import { tokenize } from "../src/lib/captions.ts";
import { BACKGROUNDS } from "../src/styles/check.ts";
import { isStyleName, STYLES } from "../src/styles/index.ts";
import type { BoxSpec } from "../src/types.ts";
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
if (typeof s.background === "object" && s.background) checkVideoFile("Top of file", "background video", s.background.video);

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
  } else if (typeof sc.background === "object" && sc.background) {
    checkVideoFile(at, "background video", sc.background.video);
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
  if (!["hook", "diagram", "lesson", "signature"].includes(sc.type)) {
    errors.push(`${at}: invalid type, must be hook | diagram | lesson | signature (this scene will render empty).`);
    return;
  }
  if (sc.type === "hook" && typeof sc.visual?.counter?.to !== "number") errors.push(`${at}: hook is missing visual.counter.to.`);
  if (sc.type === "hook") checkIcon(at, "visual", sc.visual?.icon);
  if (sc.type === "diagram" && !Array.isArray(sc.visual?.boxes)) {
    errors.push(`${at}: diagram is missing visual.boxes (rendering will fail).`);
    return;
  }
  if (sc.type === "diagram") {
    const labels = sc.visual.boxes.map(label);
    sc.visual.boxes.forEach((b) => typeof b !== "string" && checkIcon(at, `box "${b.label}"`, b.icon));
    if (labels.length === 0) errors.push(`${at}: boxes is empty.`);
    if (labels.length > 5) warns.push(`${at}: only the first 5 boxes are drawn.`);
    // Long label/subline: the template shrinks or wraps it automatically; report it so you know before rendering.
    const shown = sc.visual.boxes.slice(0, 5);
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
  if (sc.type === "lesson" && !sc.visual.question?.trim()) errors.push(`${at}: missing the closing question.`);
  if (sc.type === "lesson")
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
if (s.scenes[s.scenes.length - 1]?.type !== "lesson") warns.push("The last scene should be a lesson (lesson + question).");
if (total < 55 || total > 90) warns.push(`Estimated duration ${total.toFixed(0)}s, target 60–90s.`);
const unopened = (s.sources ?? []).filter((x) => !x.opened);
if (!s.unverified && unopened.length) errors.push(`${unopened.length} sources are not opened yet, but the episode is not marked unverified.`);
if (!s.sources?.length) warns.push("No sources listed.");

console.log(`${s.title}: ${s.scenes.length} scenes, about ~${total.toFixed(0)}s${s.unverified ? " · DRAFT" : ""}`);
warns.forEach((w) => console.log(`  ! ${w}`));
errors.forEach((e) => console.log(`  ✗ ${e}`));
if (errors.length) process.exit(1);
console.log(errors.length || warns.length ? "No blocking errors." : "OK.");
