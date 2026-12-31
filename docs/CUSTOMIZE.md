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
| 6 | Make your first episode from a recipe | `npm run new:episode -- <slug> --recipe ...` |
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

The scene types are not locked to a section: a `context` can be a `route` (a map of how to get there), `events` can be `grid` cards or a photo `gallery`, a `rootcause` can be a full-frame `photo`. Varying them keeps the video lively; see "More layouts" in the README.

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
| `decor` | Icons drifting faintly around the frame edges in every scene, e.g. `["plane", "compass"]`. Leave it out for a clean look |

Tips for picking colors:

- Stay with a dark background. Reels overlays white text and buttons on your video, and dark frames keep subtitles and b-roll readable.
- One strong accent works better than several. `accent2` only tints backgrounds.
- `npm test` checks every style for contrast (text on background and boxes, accent on background, sublines) and for an accent that clashes with the error color.

To save the sheet as an image (to compare options or show someone): `npm run style:sheet -- <name>` writes `out/style-<name>.png`.

## 5. Optional: fonts, backgrounds, music, icons

**Fonts.** Be Vietnam Pro and JetBrains Mono are bundled and cover Vietnamese. To add a font: put the `.ttf` in `public/fonts/` (check that its license allows it), load it in `src/theme.ts` with `loadFont` like the others, add a stack to `src/styles/fonts.ts`, and use it in your style. Box labels are sized with Be Vietnam Pro's measurements, so with a wider font, check long labels in the StyleSheet or in your episode preview.

**Backgrounds.** Code-drawn: `network`, `grid`, `logs` (technical), `aurora`, `bokeh`, `waves` (soft), `plain`. Or your own looping video: `{ "video": "backgrounds/file.mp4", "dim": 0.55, "blur": 3 }`. Per scene, `broll` plays a clip behind the content. See "Animated backgrounds" and "B-roll" in the README.

**Photos.** For visual subjects (travel, food, places), give scenes a `photo` background or use full-frame `photo` scenes. `npm run photos -- <slug> --add "File:..."` takes free photos from Wikimedia Commons with their license and author filled in, and the template credits them on screen. See "Photos" in the README.

**Music.** Put your channel's track at `public/music/default.mp3` (gitignored). See "Background music" in the README.

**Icons.** Pick names from `docs/icons.svg`. To add one, import it from `lucide-react` in `src/icons.ts`, then run `npm run icons` to redraw the sheet.

## 6. Make your first episode

```bash
npm run new:episode -- 01-street-food-saigon --recipe places      # channel default style
npm run new:episode -- 02-save-20-percent --recipe explainer --style finance
```

This writes `public/episodes/<slug>/script.json` with every section in place and `TODO` placeholders. `--recipe` picks which layouts the starter uses (see [Recipes](#recipes-a-sample-episode-for-each-domain) below): `story` (the default), `places`, `explainer` or `stick`. Then:

1. Replace the TODOs: narration in `text`, box labels, icons, the hook number. Box `highlight` must match a box label exactly.
2. `npm run check -- <slug>`: flags leftover TODOs, unknown styles, icons and backgrounds, long sentences and labels. Costs nothing.
3. Preview without a voiceover: `npm run dev`, open **Episode**, set `episode` to your slug. Photos you haven't downloaded yet show as placeholders in Studio (a render stops until they're there).
4. `npm run tts -- <slug>`, then `npm run render -- <slug>`.

## 7. Branding images and cleanup

- `src/brand/` (avatar, page cover, YouTube banner, exported with `npm run brand`) is artwork made for Black Box IT: heartbeat line, terminal, "postmortem log". Redesign it for your channel or delete it and its `<Still>` entries in `src/Root.tsx`.
- The sample episodes in `public/episodes/` can go once you have your own. Then update the default `episode` prop of the **Episode** composition in `src/Root.tsx`, so Studio doesn't open a missing episode.
- Update `package.json` (`description`) and the README for your channel.

## Recipes: a sample episode for each domain

A video looks monotonous when every scene is the same stack of boxes. The template has over a dozen layouts; a recipe is a tested mix of them for one kind of subject. Start a sample episode for a new domain from the closest recipe, then swap scenes as you like: any scene type works in any section.

### The four recipes

| Section | `story` | `places` | `explainer` | `stick` |
|---|---|---|---|---|
| `hook` | Counting number | Counting number over a hero photo | Counting number | Counting number |
| `context` | Boxes with arrows | `route`: a vehicle travels past 2–5 stops | List of points with icons | `stick`: a figure at work |
| `events` | Boxes + timeline, step 1 | `grid` photo cards + timeline | `grid` icon cards (up to 4) + timeline | `stick`: something goes wrong |
| `events` | Same boxes, step 2 | `gallery`: 2–4 tilted prints | Boxes with arrows, step 2 | `stick`: how it ends (after `rootcause`) |
| `rootcause` | One box circled (or turned red) | Full-frame `photo` with a title | Two cards, one circled | One box circled |
| `lesson` | Checklist + question | Checklist + question | Checklist + question | Checklist + question |
| Needs photos | No | Yes, about 10 | No | No |
| Fits | Incidents, case studies, history, true stories | Travel, food, venues, events, real estate | Money, language, fitness, health, how-to, product comparisons | Short stories about people: mistakes, scams, everyday situations |

### Blueprints by domain

Starting points for a sample episode in each domain: recipe, a style to create with `npm run new:style`, and what each section shows.

| Domain | Recipe | Style idea | Hook | Context | Events | Rootcause | Lesson |
|---|---|---|---|---|---|---|---|
| Tech incidents | `story` | `tech` (built in) | "$440 million" lost | Systems involved | Minute by minute, boxes turn red | ROOT CAUSE: the failing box | LESSON |
| Travel | `places` | `travel` (built in) | "3 days" | Route from the airport | Cards for day 1, gallery for day 3 | MUST DO: full-frame photo | TIPS |
| Food | `places` | warm red/orange accent, `--labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS"`, decor `utensils, soup, coffee` | "5 dishes" | Route through the stalls | Dish photo cards, then a gallery | MUST TRY: one dish full-frame | Ordering tips |
| Personal finance | `explainer` | green or teal accent, decor `coins, piggy-bank, wallet` | "20%" | Your situation | 4 options as cards, then the plan | THE KEY MOVE circled | CHECKLIST |
| Language tips | `explainer`, or the lesson scenes (see the `02-en-fewer-vs-less` sample) | `language` (built in) | headline "fewer or less?" | `list` of the rule, `vocab` card | `quiz`, then its answer | `compare`: wrong vs right | `recap` |
| Fitness / health | `explainer` | energetic orange or lime | "15 minutes" | Who it's for | Exercise cards, then the routine | Most common mistake | Weekly checklist |
| History | `story` with photos | sepia/gold accent, `terminal: false` | a year or a number | Map: `route` of the places | Events on a timeline | THE TURNING POINT | What changed |
| Product reviews | `explainer` + box photos | neutral accent | price or score | What it's for | Pros/cons cards with product photos | DEAL BREAKER | Who should buy |

Use `highlight` (a circle) for "the one thing to remember". Keep `error` (red) for domains where something actually went wrong.

### Keeping a video lively

- **Change the layout from scene to scene.** Avoid three scenes in a row that look the same; `places` and `explainer` alternate list, cards, map and photos. The exception is `story`, where one diagram stays on screen on purpose and changes (a timeline moves, a box turns red, one gets circled).
- **Put pictures inside the frame, not only behind it.** Photo thumbnails in boxes (`"photo"` on a box), photo cards and galleries read as "real"; background photos alone feel like wallpaper.
- **One idea per scene, 1–3 short sentences.** A gallery or card scene needs about as many sentences as it has items, so each one lands with its narration.
- **Carry a timeline across the `events` scenes** (`DAY 1–3`, `STEP 1–2`) so viewers know where they are.
- **Use `route` only for real movement**: a trip, a process that passes through stations, the path of money or data.
- **A photo can appear twice** (a card, then full-frame as the highlight); more than that and it feels padded.
- **Add `decor` to the style** for visual subjects: a few domain icons drifting at the edges make empty space feel designed.

### Making a sample video for a new domain

This is how the Hoi An demo was made, and how to add one for your domain to the README.

1. `npm run new:style -- food --accent "#FF7A45" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS"`, then add `decor` and tune it in StyleSheet.
2. `npm run new:episode -- 04-food-saigon --style food --recipe places`.
3. Write the narration. For photos, search [Wikimedia Commons](https://commons.wikimedia.org) and add each one: `npm run photos -- 04-food-saigon --add "File:..." --as banh-mi.jpg`, then put the file name in place of the `TODO-*.jpg`.
4. `npm run check -- 04-food-saigon` until it's clean, and preview in Studio.
5. `npm run tts -- 04-food-saigon`, `npm run render -- 04-food-saigon`.
6. For the README, make a smaller MP4 and a 2× speed GIF preview (needs ffmpeg):

   ```bash
   ffmpeg -i out/04-food-saigon.mp4 -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k public/demo/04-food-saigon.mp4
   ffmpeg -i out/04-food-saigon.mp4 -vf "setpts=0.5*PTS,fps=6,scale=300:-1:flags=lanczos,palettegen=max_colors=64" /tmp/palette.png
   ffmpeg -i out/04-food-saigon.mp4 -i /tmp/palette.png -lavfi "setpts=0.5*PTS,fps=6,scale=300:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=none:diff_mode=rectangle" public/demo/04-food-saigon.gif
   ```

   Then add a cell to the Demo table at the top of the README. Photo-heavy videos make bigger GIFs; aim for under 5 MB (lower `fps` or `max_colors` if needed). If the photos are CC BY, keep their on-screen credits and say where they come from under the table.

## Checklist

- [ ] The five sections mean something for your subject, and you know which scenes use `error` vs `highlight`
- [ ] `src/series.ts`: name, tagline, greeting, `defaultStyle`
- [ ] `src/styles/<name>.ts` created and tuned in StyleSheet; `npm test` passes
- [ ] Your music, background videos, fonts (optional)
- [ ] First episode from the closest recipe, with a different layout each scene: `npm run check` clean, previewed, voiced, rendered
- [ ] Branding images redone or removed; sample episodes and the Root default updated

## Using an AI coding assistant

This repo is easy for an assistant to adapt because the steps above are file edits and commands. A prompt that works well:

> Read docs/CUSTOMIZE.md. Set this template up for a channel called "<name>" about <subject>, in <language>. Propose the section labels and a color palette first, then create the style with npm run new:style, update src/series.ts, export the StyleSheet so I can review it, and create a first episode about <topic> with npm run new:episode, using the recipe from the "Recipes" section that fits best.
