/**
 * Create a new episode folder with a starter script.json:
 *   npm run new:episode -- <slug> [--style <name>]
 *
 * The starter follows the 5-part structure (hook, context, events, highlight, lesson) with placeholder
 * text marked TODO; npm run check warns until every TODO is replaced.
 * Without --style, the episode uses the channel default (SERIES.defaultStyle in src/series.ts).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SERIES } from "../src/series.ts";
import { STYLES } from "../src/styles/index.ts";
import type { EpisodeScript } from "../src/types.ts";
import { episodeDir } from "./lib.ts";

const args = process.argv.slice(2);
const slug = args[0];
const i = args.indexOf("--style");
const style = i > 0 ? args[i + 1] : undefined;

if (!slug || slug.startsWith("--")) {
  console.error("Usage: npm run new:episode -- <slug> [--style <name>]");
  process.exit(1);
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error(`Slug "${slug}": use lowercase letters, digits and dashes (e.g. 04-street-food-saigon).`);
  process.exit(1);
}
if (style !== undefined && !Object.hasOwn(STYLES, style)) {
  console.error(`Unknown style "${style}". Available: ${Object.keys(STYLES).join(", ")}. Create one with npm run new:style -- ${style}`);
  process.exit(1);
}
const dir = episodeDir(slug);
if (existsSync(join(dir, "script.json"))) {
  console.error(`public/episodes/${slug}/script.json already exists.`);
  process.exit(1);
}

const timeline = { marks: ["STEP 1", "STEP 2", "STEP 3"] };
const steps = [
  { label: "TODO step one", sub: "TODO detail", icon: "rocket" },
  { label: "TODO step two", sub: "TODO detail", icon: "camera" },
  { label: "TODO step three", sub: "TODO detail", icon: "sun" },
];
const script: EpisodeScript = {
  id: slug,
  title: "TODO episode title",
  ...(style ? { style } : {}),
  unverified: true,
  scenes: [
    {
      type: "hook",
      section: "hook",
      text: "TODO: one hook sentence, about 3 seconds.",
      visual: { counter: { to: 3, suffix: " things" }, icon: "sparkles", subline: "TODO subline" },
    },
    {
      type: "diagram",
      section: "context",
      text: "TODO: set the scene in one or two short sentences.",
      visual: { boxes: ["TODO box one", "TODO box two", "TODO box three"] },
    },
    {
      type: "diagram",
      section: "events",
      text: "TODO: what happens first.",
      visual: { boxes: steps, timeline: { ...timeline, active: 0 } },
    },
    {
      type: "diagram",
      section: "events",
      text: "TODO: what happens next.",
      visual: { boxes: steps, timeline: { ...timeline, active: 1 } },
    },
    {
      type: "diagram",
      section: "rootcause",
      text: "TODO: the one thing to remember.",
      visual: { boxes: steps, highlight: "TODO step two", flow: false, note: "TODO short note" },
    },
    {
      type: "lesson",
      section: "lesson",
      text: "TODO: three or four takeaways, then a question for the comments.",
      visual: { checklist: ["TODO tip one", "TODO tip two", "TODO tip three"], question: "TODO question?" },
    },
  ],
  sources: [{ title: "TODO source title", url: "https://example.com", opened: false }],
};

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "script.json"), JSON.stringify(script, null, 2) + "\n");
console.log(`Created public/episodes/${slug}/script.json (style: ${style ?? `channel default "${SERIES.defaultStyle}"`}).
Next:
  1. Replace every TODO (narration in "text", labels, icons: see docs/icons.svg).
  2. npm run check -- ${slug}
  3. npm run tts -- ${slug}
  4. npm run render -- ${slug}
Preview without a voiceover any time: npm run dev → Episode, prop "episode": "${slug}".`);
