# Make the template yours

English | [Tiếng Việt](CUSTOMIZE.vi.md)

Out of the box, this template is set up for **Black Box IT**, a channel about tech incidents: dark terminal look, green accent, `> ROOT CAUSE_` labels, a black-box signature. A second sample style, `travel`, shows the same scenes with a warm, rounded look.

To turn it into a channel about **your** subject (food, travel, personal finance, language tips, fitness...), work through the steps below. None of them need React code: you edit a few small config files and run a few commands.

| Step | What | Where |
|---|---|---|
| 1 | Map your subject onto the 5-part structure | on paper |
| 2 | Channel name, tagline, greeting, default style | `src/series.ts` |
| 3 | Create a style for your domain | `npm run new:style` |
| 4 | Tune the style while watching a live preview | `src/styles/<name>.ts` + Studio "StyleSheet" |
| 5 | Optional: fonts, backgrounds, music, icons | `public/`, `src/theme.ts`, `src/icons.ts` |
| 6 | Make your first episode | `npm run new:episode` |
| 7 | Branding images and cleanup | `src/brand/`, sample episodes |

## 1. Map your subject onto the 5-part structure

Every episode follows the same five sections. The animations are fixed; what each section *means* is up to you, and its label on screen comes from your style.

| Section | Scene | Tech incidents | Travel | Food | Personal finance | Language tips |
|---|---|---|---|---|---|---|
| `hook` | Counting number | INCIDENT: "$440 million" | TRAVEL: "3 days" | FOOD: "5 dishes" | MONEY: "20%" | TIP: "2 words" |
| `context` | Box diagram | CONTEXT: the systems involved | WHERE: how to get there | WHERE: the street, the stall | THE SITUATION | THE RULE |
| `events` | Diagram + timeline | WHAT HAPPENED, minute by minute | ITINERARY, day by day | THE DISHES, one by one | THE PLAN, month by month | EXAMPLES |
| `rootcause` | Circle one box | ROOT CAUSE | MUST DO | MUST TRY | THE KEY MOVE | THE TRAP |
| `lesson` | Checklist + question | LESSON | TIPS | TIPS | CHECKLIST | REMEMBER |

Two things to keep in mind:

- The diagram's `error` (box turns red, red pulsing border) means "this went wrong". For subjects without failures, use `highlight` (a circle) instead and leave `error` out.
- Hook numbers count up from 0. Pick something countable: a price, a duration, a number of items.

## 2. Channel identity: `src/series.ts`

```ts
export const SERIES = {
  defaultStyle: "tech",            // style for episodes without "style" in script.json
  name: "BLACK BOX IT",            // shown large on the signature scene
  tagline: "Every incident leaves a trace",
  signature: "Welcome to Black Box IT, where ...",   // read aloud right after the hook
};
```

- Change `name`, `tagline` and `signature` to your channel's. The signature narration is part of the voiceover, so run `npm run tts` again for episodes you already voiced.
- Don't want a greeting? Add `"signature": false` to an episode's `script.json`.
- `defaultStyle` is set for you in the next step if you pass `--default`.

## 3. Create a style for your domain

```bash
npm run new:style -- food --accent "#FFB000" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS" --default
```

This creates `src/styles/food.ts` and registers it, so episodes can use `"style": "food"`.

| Flag | Meaning |
|---|---|
| `<name>` | Lowercase letters, digits, dashes: `food`, `personal-finance` |
| `--from` | Style to copy. `travel` (default) is a clean, rounded start that suits most subjects; `tech` gives the terminal look |
| `--accent` | Your main color as `#RRGGBB`. The soft accent and highlight follow it |
| `--labels` | The five section labels, comma-separated, in order: hook, context, events, rootcause, lesson |
| `--default` | Also make it the channel default in `src/series.ts` |

If the new style has a readability problem (for example an accent too close to the error red), the command prints a warning, and `npm test` fails until you fix it.

## 4. Tune the style with a live preview

```bash
npm run dev
```

In Remotion Studio, open the **StyleSheet** composition and set its `style` prop to your style's name. It shows every scene type at once: hook, signature, diagram with timeline, error box, highlight circle, checklist, subtitles. Edit `src/styles/<name>.ts` and the sheet updates as you save.

| Field | What it changes |
|---|---|
| `colors.bg` | Frame background |
| `colors.panel`, `colors.panelBorder` | Diagram box fill and border, arrows, timeline track |
| `colors.text`, `colors.muted` | Main text; sublines and inactive timeline marks |
| `colors.accent`, `colors.accentSoft` | Labels, numbers, icons, the word being spoken; soft fills behind icons and the closing question |
| `colors.accent2` | Second color in the `aurora`, `bokeh` and `waves` backgrounds |
| `colors.error`, `colors.errorSoft` | Failing box and its glow (keep it red-ish, and at least 30° of hue away from the accent) |
| `colors.highlight` | The circle around the `highlight` box |
| `colors.shade` | `"r, g, b"` of the dark layer behind subtitles and over background videos (usually `bg`) |
| `fonts.sans`, `fonts.label` | Body text; numbers and small labels (`MONO` for a technical feel, `SANS` for a friendly one) |
| `terminal` | `true`: `> LABEL_` prompts, `?>` before the question, black-box signature. `false`: pill labels and an icon badge |
| `radius` | Box corner radius in px (20 sharp, 32 soft) |
| `background` | Default background for episodes of this style |
| `sectionLabels` | Labels for the five sections (an episode can still override some with `sectionLabels`) |
| `signatureIcon` | Icon on the signature badge when `terminal` is `false` (name from `docs/icons.svg`) |

Tips for picking colors:

- Stay with a dark background. Reels overlays white text and buttons on your video, and dark frames keep subtitles and b-roll readable.
- One strong accent works better than several. `accent2` only tints backgrounds.
- `npm test` checks every style for contrast (text on background and boxes, accent on background, sublines) and for an accent that clashes with the error color.

To save the sheet as an image (to compare options or show someone): `npm run style:sheet -- <name>` writes `out/style-<name>.png`.

## 5. Optional: fonts, backgrounds, music, icons

**Fonts.** Be Vietnam Pro and JetBrains Mono are bundled and cover Vietnamese. To add a font: put the `.ttf` in `public/fonts/` (check that its license allows it), load it in `src/theme.ts` with `loadFont` like the others, add a stack to `src/styles/fonts.ts`, and use it in your style. Box labels are sized with Be Vietnam Pro's measurements, so with a wider font, check long labels in the StyleSheet or in your episode preview.

**Backgrounds.** Code-drawn: `network`, `grid`, `logs` (technical), `aurora`, `bokeh`, `waves` (soft), `plain`. Or your own looping video: `{ "video": "backgrounds/file.mp4", "dim": 0.55, "blur": 3 }`. Per scene, `broll` plays a clip behind the content. See "Animated backgrounds" and "B-roll" in the README.

**Music.** Put your channel's track at `public/music/default.mp3` (gitignored). See "Background music" in the README.

**Icons.** Pick names from `docs/icons.svg`. To add one, import it from `lucide-react` in `src/icons.ts`, then run `npm run icons` to redraw the sheet.

## 6. Make your first episode

```bash
npm run new:episode -- 01-street-food-saigon            # uses the channel default style
npm run new:episode -- 02-hoi-an --style travel         # or pick one
```

This writes `public/episodes/<slug>/script.json` with every section in place and `TODO` placeholders. Then:

1. Replace the TODOs: narration in `text`, box labels, icons, the hook number. Box `highlight` must match a box label exactly.
2. `npm run check -- <slug>`: flags leftover TODOs, unknown styles, icons and backgrounds, long sentences and labels. Costs nothing.
3. Preview without a voiceover: `npm run dev`, open **Episode**, set `episode` to your slug.
4. `npm run tts -- <slug>`, then `npm run render -- <slug>`.

## 7. Branding images and cleanup

- `src/brand/` (avatar, page cover, YouTube banner, exported with `npm run brand`) is artwork made for Black Box IT: heartbeat line, terminal, "postmortem log". Redesign it for your channel or delete it and its `<Still>` entries in `src/Root.tsx`.
- The sample episodes in `public/episodes/` can go once you have your own. Then update the default `episode` prop of the **Episode** composition in `src/Root.tsx`, so Studio doesn't open a missing episode.
- Update `package.json` (`description`) and the README for your channel.

## Checklist

- [ ] The five sections mean something for your subject, and you know which scenes use `error` vs `highlight`
- [ ] `src/series.ts`: name, tagline, greeting, `defaultStyle`
- [ ] `src/styles/<name>.ts` created and tuned in StyleSheet; `npm test` passes
- [ ] Your music, background videos, fonts (optional)
- [ ] First episode: `npm run check` clean, previewed, voiced, rendered
- [ ] Branding images redone or removed; sample episodes and the Root default updated

## Using an AI coding assistant

This repo is easy for an assistant to adapt because the steps above are file edits and commands. A prompt that works well:

> Read docs/CUSTOMIZE.md. Set this template up for a channel called "<name>" about <subject>, in <language>. Propose the section labels and a color palette first, then create the style with npm run new:style, update src/series.ts, export the StyleSheet so I can review it, and create a first episode about <topic> with npm run new:episode.
