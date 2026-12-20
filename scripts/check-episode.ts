/**
 * Quick check of script.json before generating the voiceover (costs no credits):
 *   npm run check -- 01-knight-capital
 */
import { ICON_NAMES, isIconName } from "../src/icons.ts";
import { diagramLayout } from "../src/layout.ts";
import { boxTextFit } from "../src/lib/textFit.ts";
import { BROLL_DIR, brollPath, brollProblems } from "../src/lib/broll.ts";
import { tokenize } from "../src/lib/captions.ts";
import type { BoxSpec } from "../src/types.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { episodeDir, readScript } from "./lib.ts";

const slug = process.argv[2];
if (!slug) {
  console.error("Cách dùng: npm run check -- <slug-tập>");
  process.exit(1);
}
const s = readScript(slug);
const errors: string[] = [];
const warns: string[] = [];
const label = (b: BoxSpec) => (typeof b === "string" ? b : b.label);
const WPS = 3.5;

/** Reports icon names not found in src/icons.ts, with a few similar names. */
const checkIcon = (at: string, where: string, name: unknown) => {
  if (name === undefined) return;
  if (isIconName(name)) return;
  const q = String(name).toLowerCase();
  const near = ICON_NAMES.filter((n) => q.split(/[-_\s]+/).some((part) => part.length > 2 && (n.includes(part) || (n.length > 2 && part.includes(n))))).slice(0, 6);
  errors.push(
    `${at}: ${where} icon "${String(name)}" không có trong bộ icon (src/icons.ts), cảnh sẽ không có icon.` +
      (near.length ? ` Gần giống: ${near.join(", ")}.` : ""),
  );
};

/** Reports a missing video file (background or b-roll). Only a warning, since clips aren't in the repo and another machine may not have them yet. */
const checkVideoFile = (at: string, what: string, pathInPublic: string) => {
  if (!existsSync(join(process.cwd(), "public", pathInPublic)))
    warns.push(`${at}: chưa có ${what} public/${pathInPublic}, render sẽ báo lỗi cho tới khi đặt file vào.`);
};
if (typeof s.background === "object" && s.background) checkVideoFile("Đầu file", "video nền", s.background.video);

let total = 0;
s.scenes.forEach((sc, i) => {
  const at = `Cảnh ${i + 1} (${sc.type})`;
  if (sc.broll !== undefined) {
    const problems = brollProblems(sc.broll);
    problems.forEach((p) => errors.push(`${at}: ${p}`));
    if (!problems.length) {
      const src = typeof sc.broll === "string" ? sc.broll : sc.broll.src;
      checkVideoFile(at, "b-roll", brollPath(slug, src));
    }
    if (sc.background !== undefined) warns.push(`${at}: có cả broll và background, cảnh sẽ dùng broll.`);
  } else if (typeof sc.background === "object" && sc.background) {
    checkVideoFile(at, "video nền", sc.background.video);
  }
  if (!sc.text?.trim()) errors.push(`${at}: thiếu lời thoại.`);
  for (const sentence of sc.text.split(/(?<=[.!?])\s+/)) {
    const n = tokenize(sentence).length;
    if (n >= 20) warns.push(`${at}: câu ${n} từ (nên dưới 20): "${sentence}"`);
  }
  const secs = tokenize(sc.text).length / WPS;
  total += secs;
  if (sc.type === "hook" && secs > 3.5) warns.push(`${at}: hook ước tính ${secs.toFixed(1)}s, nên khoảng 3s.`);
  if (!["hook", "diagram", "lesson", "signature"].includes(sc.type)) {
    errors.push(`${at}: type không hợp lệ, chỉ có hook | diagram | lesson | signature (cảnh này sẽ trống khi render).`);
    return;
  }
  if (sc.type === "hook" && typeof sc.visual?.counter?.to !== "number") errors.push(`${at}: hook thiếu visual.counter.to.`);
  if (sc.type === "hook") checkIcon(at, "visual", sc.visual?.icon);
  if (sc.type === "diagram" && !Array.isArray(sc.visual?.boxes)) {
    errors.push(`${at}: diagram thiếu visual.boxes (render sẽ lỗi).`);
    return;
  }
  if (sc.type === "diagram") {
    const labels = sc.visual.boxes.map(label);
    sc.visual.boxes.forEach((b) => typeof b !== "string" && checkIcon(at, `hộp "${b.label}"`, b.icon));
    if (labels.length === 0) errors.push(`${at}: boxes rỗng.`);
    if (labels.length > 5) warns.push(`${at}: chỉ vẽ 5 hộp đầu.`);
    // Long label/subline: the template shrinks or wraps it automatically; report it so you know before rendering.
    const shown = sc.visual.boxes.slice(0, 5);
    const { boxW, boxH } = diagramLayout(shown.length, !!sc.visual.timeline?.marks?.length, !!sc.visual.note);
    shown.forEach((b) => {
      const sub = typeof b === "string" ? undefined : b.sub;
      const icon = typeof b !== "string" && isIconName(b.icon);
      const fit = boxTextFit({ label: label(b), sub, icon, boxW, boxH });
      const name = `hộp "${label(b)}"`;
      if (fit.overflow) errors.push(`${at}: ${name} quá dài, thu nhỏ hết mức vẫn tràn khung. Rút ngắn nhãn hoặc dòng phụ.`);
      else if (fit.labelWrap) warns.push(`${at}: ${name} dài, nhãn sẽ xuống hai dòng và nhỏ lại (${Math.round(fit.scale * 100)}%). Nên rút ngắn.`);
      else if (fit.scale < 0.85) warns.push(`${at}: ${name} dài, chữ sẽ nhỏ lại còn ${Math.round(fit.scale * 100)}%.`);
    });
    for (const key of ["error", "highlight"] as const) {
      const v = sc.visual[key];
      if (v && !labels.includes(v)) errors.push(`${at}: ${key} "${v}" không khớp nhãn hộp nào (${labels.join(", ")}).`);
    }
    const tl = sc.visual.timeline;
    if (tl && (tl.active < 0 || tl.active >= tl.marks.length)) errors.push(`${at}: timeline.active ngoài phạm vi.`);
  }
  if (sc.type === "lesson" && !sc.visual.question?.trim()) errors.push(`${at}: thiếu câu hỏi cuối.`);
  if (sc.type === "lesson")
    (sc.visual.checklist ?? []).forEach((it, k) => {
      if (typeof it === "string") return;
      if (!it.text?.trim()) errors.push(`${at}: dòng checklist ${k + 1} thiếu text.`);
      checkIcon(at, `dòng checklist ${k + 1}`, it.icon);
    });
});

const capPath = join(episodeDir(slug), "captions.json");
if (existsSync(capPath)) {
  const cap = JSON.parse(readFileSync(capPath, "utf8"));
  if (cap.scenes?.length !== s.scenes.length)
    errors.push(`captions.json có ${cap.scenes?.length} cảnh, kịch bản có ${s.scenes.length}: giọng đọc đã cũ, chạy lại npm run tts.`);
}
const brollCount = s.scenes.filter((sc) => sc.broll !== undefined).length;
if (brollCount) console.log(`B-roll: ${brollCount} cảnh, file đặt trong public/episodes/${slug}/${BROLL_DIR}/`);
if (s.scenes[0]?.type !== "hook") warns.push("Cảnh đầu nên là hook.");
if (s.scenes[s.scenes.length - 1]?.type !== "lesson") warns.push("Cảnh cuối nên là lesson (bài học + câu hỏi).");
if (total < 55 || total > 90) warns.push(`Thời lượng ước tính ${total.toFixed(0)}s, mục tiêu 60–90s.`);
const unopened = (s.sources ?? []).filter((x) => !x.opened);
if (!s.unverified && unopened.length) errors.push(`Có ${unopened.length} nguồn chưa mở mà tập không đánh dấu unverified.`);
if (!s.sources?.length) warns.push("Chưa liệt kê nguồn.");

console.log(`${s.title}: ${s.scenes.length} cảnh, ước tính ~${total.toFixed(0)}s${s.unverified ? " · BẢN NHÁP" : ""}`);
warns.forEach((w) => console.log(`  ! ${w}`));
errors.forEach((e) => console.log(`  ✗ ${e}`));
if (errors.length) process.exit(1);
console.log(errors.length || warns.length ? "Không có lỗi chặn." : "OK.");
