/**
 * Kiểm tra nhanh script.json trước khi tạo giọng (không tốn credit):
 *   npm run check -- 01-knight-capital
 */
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

let total = 0;
s.scenes.forEach((sc, i) => {
  const at = `Cảnh ${i + 1} (${sc.type})`;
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
  if (sc.type === "diagram" && !Array.isArray(sc.visual?.boxes)) {
    errors.push(`${at}: diagram thiếu visual.boxes (render sẽ lỗi).`);
    return;
  }
  if (sc.type === "diagram") {
    const labels = sc.visual.boxes.map(label);
    if (labels.length === 0) errors.push(`${at}: boxes rỗng.`);
    if (labels.length > 5) warns.push(`${at}: chỉ vẽ 5 hộp đầu.`);
    for (const key of ["error", "highlight"] as const) {
      const v = sc.visual[key];
      if (v && !labels.includes(v)) errors.push(`${at}: ${key} "${v}" không khớp nhãn hộp nào (${labels.join(", ")}).`);
    }
    const tl = sc.visual.timeline;
    if (tl && (tl.active < 0 || tl.active >= tl.marks.length)) errors.push(`${at}: timeline.active ngoài phạm vi.`);
  }
  if (sc.type === "lesson" && !sc.visual.question?.trim()) errors.push(`${at}: thiếu câu hỏi cuối.`);
});

const capPath = join(episodeDir(slug), "captions.json");
if (existsSync(capPath)) {
  const cap = JSON.parse(readFileSync(capPath, "utf8"));
  if (cap.scenes?.length !== s.scenes.length)
    errors.push(`captions.json có ${cap.scenes?.length} cảnh, kịch bản có ${s.scenes.length}: giọng đọc đã cũ, chạy lại npm run tts.`);
}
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
