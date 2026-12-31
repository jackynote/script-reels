/**
 * Create a new episode folder with a starter script.json:
 *   npm run new:episode -- <slug> [--style <name>] [--recipe story|places|explainer|stick]
 *
 * The starter follows the 5-part structure (hook, context, events, rootcause, lesson) with placeholder
 * text marked TODO; npm run check warns until every TODO is replaced. The recipe picks the scene layouts
 * (see "Recipes" in docs/CUSTOMIZE.md):
 *   story      boxes with arrows, a timeline, one box circled: incidents, case studies, history
 *   places     photos, a route map, photo cards, a gallery: travel, food, venues, events
 *   explainer  icon cards and lists, no photos needed: money, language, fitness, how-to
 *   stick      stick figures act out a short story, no photos needed: true stories, mistakes, everyday situations
 * Without --style, the episode uses the channel default (SERIES.defaultStyle in src/series.ts).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { SERIES } from "../src/series.ts";
import { STYLES } from "../src/styles/index.ts";
import type { EpisodeScript, Scene } from "../src/types.ts";
import { episodeDir } from "./lib.ts";

const args = process.argv.slice(2);
const slug = args[0];
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i > 0 ? args[i + 1] : undefined;
};
const style = flag("--style");
const RECIPES = ["story", "places", "explainer", "stick"] as const;
type Recipe = (typeof RECIPES)[number];
const recipe = (flag("--recipe") ?? "story") as Recipe;

if (!slug || slug.startsWith("--")) {
  console.error("Usage: npm run new:episode -- <slug> [--style <name>] [--recipe story|places|explainer|stick]");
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
if (!RECIPES.includes(recipe)) {
  console.error(`Unknown recipe "${recipe}". Available: ${RECIPES.join(", ")} (see "Recipes" in docs/CUSTOMIZE.md).`);
  process.exit(1);
}
const dir = episodeDir(slug);
if (existsSync(join(dir, "script.json"))) {
  console.error(`public/episodes/${slug}/script.json already exists.`);
  process.exit(1);
}

const hook = (subline: string, photo?: string): Scene => ({
  type: "hook",
  section: "hook",
  text: "TODO: one hook sentence, about 3 seconds.",
  visual: { counter: { to: 3, suffix: " things" }, icon: "sparkles", subline },
  ...(photo ? { photo } : {}),
});
const lesson: Scene = {
  type: "lesson",
  section: "lesson",
  text: "TODO: three or four takeaways, then a question for the comments.",
  visual: { checklist: ["TODO tip one", "TODO tip two", "TODO tip three"], question: "TODO question?" },
};

/** Boxes with arrows, a timeline across scenes, then one box circled. */
const story = (): Scene[] => {
  const timeline = { marks: ["STEP 1", "STEP 2", "STEP 3"] };
  const steps = [
    { label: "TODO step one", sub: "TODO detail", icon: "rocket" },
    { label: "TODO step two", sub: "TODO detail", icon: "camera" },
    { label: "TODO step three", sub: "TODO detail", icon: "sun" },
  ];
  return [
    hook("TODO subline"),
    {
      type: "diagram",
      section: "context",
      text: "TODO: set the scene in one or two short sentences.",
      visual: { boxes: ["TODO box one", "TODO box two", "TODO box three"] },
    },
    { type: "diagram", section: "events", text: "TODO: what happens first.", visual: { boxes: steps, timeline: { ...timeline, active: 0 } } },
    { type: "diagram", section: "events", text: "TODO: what happens next.", visual: { boxes: steps, timeline: { ...timeline, active: 1 } } },
    {
      type: "diagram",
      section: "rootcause",
      text: "TODO: the one thing to remember.",
      visual: { boxes: steps, highlight: "TODO step two", flow: false, note: "TODO short note" },
    },
    lesson,
  ];
};

/** Photo-led: hero photo, route map, photo cards, a gallery, one full-frame photo. */
const places = (): Scene[] => {
  const timeline = { marks: ["PART 1", "PART 2"] };
  return [
    hook("TODO place · region", "TODO-hero.jpg"),
    {
      type: "route",
      section: "context",
      text: "TODO: where it is and how to get there.",
      visual: {
        vehicle: "car",
        stops: [
          { label: "TODO start", sub: "TODO how you arrive", icon: "plane" },
          { label: "TODO main stop", sub: "TODO detail", photo: "TODO-stop-1.jpg" },
          { label: "TODO next stop", sub: "TODO detail", photo: "TODO-stop-2.jpg" },
        ],
      },
    },
    {
      type: "diagram",
      section: "events",
      text: "TODO: the first part, three things to see or eat.",
      visual: {
        layout: "grid",
        boxes: [
          { label: "TODO card one", sub: "TODO detail", photo: "TODO-card-1.jpg" },
          { label: "TODO card two", sub: "TODO detail", photo: "TODO-card-2.jpg" },
          { label: "TODO card three", sub: "TODO detail", photo: "TODO-card-3.jpg" },
        ],
        timeline: { ...timeline, active: 0 },
      },
    },
    {
      type: "gallery",
      section: "events",
      text: "TODO: the second part, shown as three photos.",
      visual: {
        items: [
          { photo: "TODO-gallery-1.jpg", caption: "TODO caption" },
          { photo: "TODO-gallery-2.jpg", caption: "TODO caption" },
          { photo: "TODO-gallery-3.jpg", caption: "TODO caption" },
        ],
        timeline: { ...timeline, active: 1 },
      },
    },
    {
      type: "photo",
      section: "rootcause",
      text: "TODO: if you only do one thing, make it this.",
      photo: "TODO-highlight.jpg",
      visual: { title: "TODO title", subline: "TODO subline", icon: "camera" },
    },
    lesson,
  ];
};

/** Icon-led, no photos needed: a list, icon cards, steps, one circled. */
const explainer = (): Scene[] => {
  const timeline = { marks: ["STEP 1", "STEP 2"] };
  const steps = [
    { label: "TODO step one", sub: "TODO detail", icon: "gauge" },
    { label: "TODO step two", sub: "TODO detail", icon: "calendar" },
    { label: "TODO step three", sub: "TODO detail", icon: "rocket" },
  ];
  return [
    hook("TODO subline"),
    {
      type: "diagram",
      section: "context",
      text: "TODO: the situation or the rule, in one or two short sentences.",
      visual: {
        boxes: [
          { label: "TODO point one", sub: "TODO detail", icon: "list-checks" },
          { label: "TODO point two", sub: "TODO detail", icon: "scale" },
        ],
        flow: false,
      },
    },
    {
      type: "diagram",
      section: "events",
      text: "TODO: four options or examples, one sentence each.",
      visual: {
        layout: "grid",
        boxes: [
          { label: "TODO option one", sub: "TODO detail", icon: "piggy-bank" },
          { label: "TODO option two", sub: "TODO detail", icon: "chart-line" },
          { label: "TODO option three", sub: "TODO detail", icon: "shield-check" },
          { label: "TODO option four", sub: "TODO detail", icon: "wallet" },
        ],
        timeline: { ...timeline, active: 0 },
      },
    },
    { type: "diagram", section: "events", text: "TODO: how to do it, step by step.", visual: { boxes: steps, timeline: { ...timeline, active: 1 } } },
    {
      type: "diagram",
      section: "rootcause",
      text: "TODO: the key move, or the trap to avoid.",
      visual: { layout: "grid", boxes: steps.slice(0, 2), highlight: "TODO step two", note: "TODO short note" },
    },
    lesson,
  ];
};

/** Stick figures act it out: someone at work, something goes wrong, the reason in boxes, then how it ends. */
const stick = (): Scene[] => [
  hook("TODO subline"),
  {
    type: "stick",
    section: "context",
    text: "TODO: who is it, and what do they want to get done?",
    visual: {
      actors: [{ look: "person", x: 330, steps: [{ at: 0, pose: "type", face: "focused" }] }],
      props: [
        { kind: "desk", x: 535, size: 440 },
        { kind: "clock", x: 760, y: 520, size: 230, lines: ["9:00"] },
      ],
    },
  },
  {
    type: "stick",
    section: "events",
    text: "TODO: what goes wrong, in two short sentences.",
    visual: {
      actors: [
        {
          look: "person",
          x: 330,
          steps: [
            { at: 0, pose: "type", face: "confident" },
            { at: 1.2, pose: "startle", face: "shocked", effect: "burst" },
            { at: 2.2, pose: "panic", face: "worried", effect: "sweat" },
          ],
        },
      ],
      props: [{ kind: "desk", x: 535, size: 440, steps: [{ at: 1.2, state: "error" }] }],
    },
  },
  {
    type: "diagram",
    section: "rootcause",
    text: "TODO: why it happened, in one sentence.",
    visual: { boxes: ["TODO box one", "TODO box two", "TODO box three"], highlight: "TODO box two", flow: false },
  },
  {
    type: "stick",
    section: "events",
    text: "TODO: how it ends, or what to do instead.",
    visual: {
      actors: [
        { look: "person", x: 300, steps: [{ at: 0, pose: "listen", face: "curious" }, { at: 1.8, pose: "cheer", face: "happy" }] },
        { look: "colleague", x: 700, steps: [{ at: 0, pose: "point", face: "focused", facing: -1 }, { at: 1.8, pose: "thumbs-up", face: "happy" }] },
      ],
      props: [{ kind: "bubble", x: 640, y: 560, size: 470, lines: ["TODO words"], steps: [{ at: 0.4, state: "shown" }] }],
    },
  },
  lesson,
];

const RECIPE_SCENES: Record<Recipe, () => Scene[]> = { story, places, explainer, stick };
const script: EpisodeScript = {
  id: slug,
  title: "TODO episode title",
  ...(style ? { style } : {}),
  unverified: true,
  scenes: RECIPE_SCENES[recipe](),
  sources: [{ title: "TODO source title", url: "https://example.com", opened: false }],
};

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "script.json"), JSON.stringify(script, null, 2) + "\n");
const recipeStep =
  recipe === "places"
    ? `
     Photos: add each with npm run photos -- ${slug} --add "File:<name on Wikimedia Commons>" --as <file>.jpg,
     then put that file name in place of the TODO-*.jpg. Studio shows placeholders until then.`
    : recipe === "stick"
      ? `
     Stick figures: every pose, face and prop is drawn in docs/sticks.svg. Once the narration is written, change "at" from
     seconds to a phrase in "text" ("at": "the screen"), so the action follows the voiceover.`
      : "";
console.log(`Created public/episodes/${slug}/script.json (recipe: ${recipe}, style: ${style ?? `channel default "${SERIES.defaultStyle}"`}).
Next:
  1. Replace every TODO (narration in "text", labels, icons: see docs/icons.svg).${recipeStep}
  2. npm run check -- ${slug}
  3. npm run tts -- ${slug}
  4. npm run render -- ${slug}
Preview without a voiceover any time: npm run dev → Episode, prop "episode": "${slug}".`);
