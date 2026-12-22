# reels-template

English | [Tiếng Việt](README.vi.md)

A Remotion template for a Facebook Reels series about system outages and bank attacks.
The animation code stays fixed here. Each new episode only needs you to **write `script.json`**, **generate the voiceover**, then **render**.

- Vertical 1080 × 1920 frame, 30 fps, duration calculated automatically from the voiceover.
- 5-part structure: hook (counting number) → context (box diagram + flowing data) → events (timeline at the top, boxes turn red on failure) → root cause (circle the failure point) → lesson (checklist + closing question).
- Burned-in subtitles follow ElevenLabs' per-character timestamps; the word being spoken changes color.
- **A visual style per domain** (`"style"` in `script.json`): `tech` (dark terminal look, green accent) or `travel` (warm dusk palette, lantern amber, rounded shapes). Add your own with `npm run new:style`.
- Animated backgrounds (node network, perspective grid, scrolling logs, color blobs, drifting lights, rolling waves, or your own video), one accent color per style, **red is used only for errors** (scenes with an error get a flashing red frame border). Fonts Be Vietnam Pro (text) and JetBrains Mono (numbers) are bundled in `public/fonts` (OFL license), so rendering needs no network.
- Safe areas are left at the top, bottom and right edge for the Reels UI.
- No third-party logos, screenshots or clips: every visual is drawn in code. Illustration icons are Lucide line icons (ISC), with no brand icons.

## Demo

A 45-second English tip video built on this template, with its own branding. The preview below runs at 2× speed without sound; click it to watch the full video.

<p align="center">
  <a href="public/demo/02-en-fewer-vs-less.mp4"><img src="public/demo/02-en-fewer-vs-less.gif" width="300" alt="Demo: fewer or less? A 45-second English tip video rendered with this template"></a>
</p>

## Setup

Requires Node.js 18 or later.

```bash
npm install
cp .env.example .env      # then fill in ELEVENLABS_API_KEY
npm run dev               # open Remotion Studio to preview
```

`.env` is already in `.gitignore`. Never commit your API key.

## Make it yours

The template ships set up for a tech-incident channel. To adapt it to your own subject (channel name, a visual style for your domain, section labels, a starter episode), follow **[docs/CUSTOMIZE.md](docs/CUSTOMIZE.md)**. In short:

```bash
npm run new:style -- food --accent "#FFB000" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS" --default
npm run dev                                   # open "StyleSheet", set style = food, tune src/styles/food.ts live
npm run new:episode -- 01-street-food-saigon  # starter script.json with TODOs
```

## Making a new episode

### 1. Create the episode folder

```bash
npm run new:episode -- 04-my-episode [--style travel]
```

This creates `public/episodes/04-my-episode/script.json` with all five sections and `TODO` placeholders. You can also copy an existing episode folder (then delete its `voice.mp3`, `captions.json` and `tts-response.json`).

The folder name (slug) is the name used in every command below.

### 2. Write `script.json`

Each scene has a `type`, a `section`, `text` (the narration) and `visual` (the picture). You don't need to write timings: once the voice is generated, each scene's timing is taken from the actual voiceover.

```jsonc
{
  "id": "02-bangladesh-bank",
  "title": "Episode title",
  "style": "tech",               // visual style for the episode's domain, see "Visual styles"
  "unverified": true,            // true = draft; the video shows a "DRAFT · UNVERIFIED FIGURES" banner
  "background": "network",       // optional; default background for the whole episode, see "Animated backgrounds"
  "scenes": [
    { "type": "hook", "section": "hook",
      "text": "A hook line of about 3 seconds.",
      "visual": { "counter": { "to": 81000000, "prefix": "$", "tone": "error" }, "subline": "sub line" } },

    { "type": "diagram", "section": "context",
      "text": "Context narration.",
      "visual": { "boxes": ["Box A", { "label": "Box B", "sub": "small line" }, "Box C"] } },

    { "type": "diagram", "section": "events",
      "text": "Events narration.",
      "visual": { "boxes": ["Box A", { "label": "Box B", "sub": "small line" }, "Box C"],
                  "error": "Box B",
                  "timeline": { "marks": ["T-1", "08:00", "09:15"], "active": 1 } } },

    { "type": "diagram", "section": "rootcause",
      "text": "The root cause in one sentence.",
      "visual": { "boxes": ["Box A", { "label": "Box B", "sub": "small line" }, "Box C"],
                  "error": "Box B", "highlight": "Box B", "flow": false, "note": "one emphasis line" } },

    { "type": "lesson", "section": "lesson",
      "text": "The lesson... A question for the audience?",
      "visual": { "checklist": ["Action 1", "Action 2", "Action 3"], "question": "A question that draws comments?" } }
  ],
  "sources": [{ "title": "Source name", "url": "https://...", "opened": true }],
  "estimates": ["Which figures are still estimates"]
}
```

`visual` fields:

| Scene | Field | Meaning |
|---|---|---|
| `hook` | `counter.to`, `from`, `prefix`, `suffix` | A number that counts up over 1.6 seconds |
| | `counter.format` | `compact` (default, "460 million") or `full` ("460,000,000") |
| | `counter.tone` | `error` to color it red when the number is a loss |
| | `subline` | Small text under the number |
| `diagram` | `boxes` | Up to 5 boxes, stacked vertically, joined by arrows |
| | `flow` | Data dots moving between boxes (default `true`) |
| | `error` | Label of the failing box: the box turns red, and the arrows after it turn red |
| | `highlight` | Label of the box to circle (the root cause) |
| | `timeline` | `marks` (the time points) and `active` (the current point, counting from 0) |
| | `note` | One emphasis line under the diagram |
| `lesson` | `checklist` | Up to 4 lines, shown one by one. Each line is a string, or `{ "text", "icon" }` |
| | `question` | The closing question of the video |

### Illustration icons

Add icons so the visuals carry less text. They are optional: anywhere you don't set `icon` looks the same as before, so older episodes render unchanged.

| Where | How to set it | Look |
|---|---|---|
| Diagram box | `{ "label": "...", "sub": "...", "icon": "database" }` | Icon in a square to the left of the text, appears with the box. A box in `error` turns its icon red |
| Hook | `"visual": { "counter": {...}, "icon": "skull" }` | Large icon above the number, in the number's color |
| Checklist | `"checklist": [{ "text": "...", "icon": "key-round" }, "line without icon"]` | Small icon between the tick and the text |

```jsonc
{ "type": "diagram", "section": "context",
  "text": "Narration.",
  "visual": { "boxes": [
    { "label": "Coding agent", "sub": "Daily work", "icon": "bot" },
    { "label": "API token", "sub": "Account-wide access", "icon": "key-round" },
    "Box without icon"
  ] } }
```

Icons pop in, then draw stroke by stroke. Consecutive scenes with the same `boxes` keep their icons without redrawing.

Available icon names: see [`docs/icons.svg`](docs/icons.svg) (126 icons: infrastructure, data, security, AI, alerts, money, people, time, travel). A misspelled name is flagged by `npm run check` with close suggestions; at render time an unknown icon is simply skipped.

To add an icon: find it on [lucide.dev](https://lucide.dev/icons), add one line to `ICONS` in `src/icons.ts` (kebab-case name → PascalCase `lucide-react` component), then run `npm run icons` to redraw the reference sheet. Don't add brand icons or third-party logos.

Icons come from [Lucide](https://lucide.dev) (the `lucide-react` package, ISC license: commercial use and redistribution allowed, just keep the copyright notice that ships with the package).

### Channel signature

Right after the hook, every episode automatically gets a scene greeting the audience: the channel name **BLACK BOX IT**, a typed-out tagline and a trail of footprints. Its narration is read in the voiceover and shown in the subtitles; you don't need to write it in `script.json`.

- To change the channel name, tagline or greeting: edit `src/series.ts`, then run `npm run tts` again for the episodes you want to re-render.
- To turn it off for one episode: add `"signature": false` at the top of `script.json`.
- For a custom greeting in one episode: write a `{ "type": "signature", "text": "..." }` scene yourself where you want it; the automatic scene is then skipped.

### Visual styles

The look of a video should match its domain: a travel itinerary shouldn't look like a tech postmortem. Set `"style"` at the top of `script.json`:

| Style | Look | Default background | Section labels |
|---|---|---|---|
| `"tech"` (default) | Dark terminal look, green accent, monospace labels (`> ROOT CAUSE_`), black-box signature, red highlight circle | `network` | INCIDENT · CONTEXT · WHAT HAPPENED · ROOT CAUSE · LESSON |
| `"travel"` | Warm dusk palette, lantern-amber accent, no monospace, rounded pill labels and boxes, amber highlight circle | `bokeh` | TRAVEL · WHERE · ITINERARY · MUST DO · TIPS |

A style sets the colors, fonts, label look, box corners, default background, section labels and the signature scene's look. `background` and `sectionLabels` in `script.json` still override it. Episodes without `"style"` use `defaultStyle` from `src/series.ts`.

To add a domain (food, finance, fitness...): `npm run new:style -- <name>`, then tune `src/styles/<name>.ts` while watching the **StyleSheet** composition in Studio. Step by step: [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md). `npm test` checks every style for contrast, and `npm run check` reports unknown style names.

### Section labels

Each scene shows a small label at the top for its `section`; the labels come from the episode's style. To change some of them for one episode, add `sectionLabels` at the top of `script.json`. Sections you leave out keep the style's labels.

```jsonc
"sectionLabels": { "rootcause": "DON'T MISS" }
```

### Animated backgrounds

Set `background` at the top of the file (for the whole episode) or inside a scene (overrides). Consecutive scenes with the same background keep it running smoothly, without a jump.

| Value | Look |
|---|---|
| `"network"` (`tech` default) | Slowly drifting nodes joined by wires, with data packets moving along them |
| `"grid"` | A perspective grid moving toward the viewer, good for the hook |
| `"logs"` | Faint log lines scrolling up like a terminal, good for the root cause |
| `"aurora"` | Soft color blobs moving slowly, good for the lesson |
| `"bokeh"` | Soft out-of-focus lights drifting upward (lanterns, city lights), the `travel` default |
| `"waves"` | Layered waves rolling slowly under a low sun, good for a travel hook |
| `"plain"` | Static background in the style's color |
| `{ "video": "backgrounds/file-name.mp4", "dim": 0.55, "blur": 3 }` | Your own video, looped, muted, darkened (`dim` 0–1) and blurred (`blur` px) |

Put background videos in `public/backgrounds/`. Only use video you shot or made yourself, or that has a clear license. Don't use third-party clips, logos or screenshots.

### B-roll

Each scene can have a short video clip (server room, keyboard, code on a screen...) playing behind the text. The clip is darkened and blurred so the text stays readable. Scenes without it show the usual background.

```jsonc
{
  "type": "diagram",
  "text": "...",
  "broll": "server-room.mp4",          // short form: file name in the episode's broll/ folder
  "visual": { "boxes": ["..."] }
}
```

To adjust it, use an object:

```jsonc
"broll": { "src": "keyboard.mp4", "from": 3, "dim": 0.6, "blur": 4 }
```

| Field | Meaning |
|---|---|
| `src` | File name in `public/episodes/<episode>/broll/` (subfolders allowed, e.g. `"city/night.mp4"`) |
| `from` | Start at this second of the clip, default 0 |
| `dim` | Darkening overlay, 0–1, default 0.55 (higher = darker, text stands out more) |
| `blur` | Blur (px), default 3 |

- Put clips in `public/episodes/<episode>/broll/`. That folder is gitignored, so clips never go into the repo (like `music.mp3`).
- Formats: `.mp4` (H.264, recommended), `.mov`, `.webm`, `.m4v`. Clip audio is always muted.
- A clip shorter than its scene loops (each loop restarts at `from`); a longer one is cut when the scene ends.
- Two consecutive scenes with the same b-roll (same `src`, `from`, `dim`, `blur`) play the clip continuously across both. A new clip fades in over about 0.25 seconds.
- `broll` takes priority over the scene's `background`. A later scene without `broll` goes back to the scene's or the episode's `background`.
- `--speed` speeds up the whole rendered file, so b-roll speeds up too; nothing else to change.
- Clip sources: only use clips you shot yourself or that are licensed for commercial use (for example Pexels, Pixabay), and avoid clips that show another company's logo or interface.

Tips:
- Consecutive `diagram` scenes with **the same `boxes`** are joined smoothly (the entrance animation doesn't replay, and a box that is already red stays red). To change the diagram, change `boxes`.
- `error` and `highlight` must exactly match a box label.
- Write numbers in the narration exactly as you want them read. Subtitles show exactly the words in `text`.
- With Eleven v3 you can put audio tags such as `[pause]` in `text`. Tags don't appear in the subtitles.
- Keep diagram box labels short (about 15 characters with an icon). Long labels shrink automatically, very long ones wrap to two lines; `npm run check` flags those boxes in advance.

### 3. Check the script (no credits used)

```bash
npm run check -- 02-bangladesh-bank
```

Flags sentences of 20 words or more, a hook longer than about 3 seconds, a duration outside 60–90 seconds, `error`/`highlight` that don't match a box, an `icon` name that isn't in the icon set, unopened sources in an episode not marked `unverified`, and a `broll` with a bad format or a missing clip file (a warning only, since clips aren't in the repo; render fails if one is missing).

Preview right away with `npm run dev` (without a voiceover, subtitles and timings use an estimate of about 2.5 words per second).

### 4. Generate the voiceover

```bash
npm run tts -- 02-bangladesh-bank --dry-run   # print the narration that would be sent
npm run tts -- 02-bangladesh-bank             # call ElevenLabs
```

- Default voice: `JBFqnCBsd6RMkjVDRZzb` ("George", one of ElevenLabs' default English voices). Change it with `ELEVENLABS_VOICE_ID`.
- Default model `eleven_v3`. Change it with `--model eleven_flash_v2_5` or `ELEVENLABS_MODEL_ID`.
- Default language English. For another language, use `--language vi` or `ELEVENLABS_LANGUAGE` (passed as `language_code` to the v2.5 models). Multilingual v2 does not support Vietnamese.
- The script calls the `POST /v1/text-to-speech/{voice_id}/with-timestamps` endpoint, joins all scenes' narration into one reading, then writes to the episode folder:
  - `voice.mp3`: the voiceover.
  - `captions.json`: each word with its timing, plus each scene's start/end.
  - `tts-response.json`: the raw response (gitignored).

If you generate the voice some other way (for example on the ElevenLabs website) and have a `/with-timestamps` response, or you only changed visuals in `script.json` without changing the narration, rebuild the subtitles without spending credits:

```bash
npm run captions -- 02-bangladesh-bank                    # reads tts-response.json
npm run captions -- 02-bangladesh-bank path/to/response.json
```

Note: if you change `text` you must generate the voice again, because subtitles take their words from the alignment of the recorded reading.

### 5. Render

```bash
npm run render -- 02-bangladesh-bank
```

The video goes to `out/02-bangladesh-bank.mp4`. You can add `remotion render` flags after the slug, for example `--crf=18`.

To make the video play faster, add `--speed`:

```bash
npm run render -- 02-bangladesh-bank --speed 1.25
```

This renders as usual, then also creates `out/02-bangladesh-bank-1.25x.mp4` (picture and sound sped up together, voice pitch preserved). The original file is kept. Accepts 0.5 to 2.0. Uses `ffmpeg` on your machine if present, otherwise the ffmpeg bundled with Remotion (`npx remotion ffmpeg`). It doesn't touch `voice.mp3` or `captions.json`.

### Background music

Background music plays quietly under the voiceover for the whole video: fades in over the first second, fades out over the last 2 seconds, loops if the music is shorter than the video, and is cut when the video ends. With no music file, rendering works as before.

Where to put the music file:
- `public/episodes/<episode>/music.mp3`: music for one episode (takes priority).
- `public/music/default.mp3`: the channel's shared music, used for every episode without its own.

Both locations are in `.gitignore`, so music isn't pushed to the repo. Only use music you have the right to use.

```bash
npm run render -- 02-bangladesh-bank                                # finds music as described above
npm run render -- 02-bangladesh-bank --music music/lofi.mp3         # another file inside public/
npm run render -- 02-bangladesh-bank --music ~/Downloads/track.mp3  # any file on your machine
npm run render -- 02-bangladesh-bank --music none                   # no music
npm run render -- 02-bangladesh-bank --music-volume 0.08            # quieter (default 0.12)
```

- `--music-volume` accepts 0 to 1. Default `0.12` (about −18 dB). If the music drowns out the voice, lower it to 0.06–0.08; if you can't hear it, raise it to 0.15–0.2.
- A file outside `public/` is copied temporarily into `public/.music-cache/` (gitignored) so Remotion can read it.
- Works together with `--speed`. The sped-up version is made from the rendered file, so the music speeds up along with the voice (pitch preserved, faster tempo).
- In `npm run dev` (Remotion Studio), music is found automatically as above. You can edit the `music` prop (a path inside `public/` or `"none"`) and `musicVolume` directly in Studio.

The first render makes Remotion download Chrome Headless Shell. If your machine blocks the network, add `--browser-executable=/path/to/chrome`.
A 404 log line for `captions.json` or `voice.mp3` when an episode has no voiceover yet is normal.

## Structure

```
src/
  Root.tsx              "Episode" composition, loads script/captions/voice, computes duration
  Episode.tsx           lays out scenes on the timeline, subtitles, audio
  styles/               visual style presets per domain (tech.ts, travel.ts, yours), registry, readability checks
  StyleSheet.tsx        "StyleSheet" composition: every scene type in one style, for designing styles
  series.ts             channel name, tagline, greeting, default style
  theme.ts              font loading, frame size, safe areas
  icons.ts              the icon set used in script.json (Lucide)
  types.ts              script.json and captions.json formats
  lib/captions.ts       ElevenLabs alignment → words → subtitle lines, scene timings
  scenes/Hook.tsx       counting number
  scenes/Diagram.tsx    boxes + arrows + flowing data, failing box, highlight circle
  scenes/Timeline.tsx   timeline bar at the top
  scenes/Lesson.tsx     checklist + question
  components/           animated backgrounds, section tags, subtitles, "draft" banner, background music, icons
scripts/
  tts.ts                calls ElevenLabs, saves voice.mp3 + captions.json
  alignment-to-captions.ts  with-timestamps response → captions.json
  check-episode.ts      checks a script
  render.mjs            renders one episode
  icon-sheet.ts         draws docs/icons.svg (npm run icons)
docs/
  icons.svg             icon name reference sheet
public/
  fonts/                Be Vietnam Pro, JetBrains Mono (OFL)
  backgrounds/          your background videos (optional)
  music/                default.mp3: the channel's shared background music (optional, gitignored)
  episodes/<slug>/      script.json, voice.mp3, captions.json, music.mp3 and broll/ (optional, gitignored)
```

## Safe areas

Defined in `src/theme.ts` (`SAFE`): top 220 px, bottom 420 px, left 72 px, right 150 px. Subtitles sit just above the bottom area. If you run an episode as an ad, Meta recommends leaving about 35% at the bottom: raise `bottom` to about 670.

## Sample episodes

- `public/episodes/01-knight-capital` and `public/episodes/02-bangladesh-bank` are incident episodes, with their sources listed in `script.json`. Check the figures against those sources before publishing anything based on them.
- `public/episodes/03-travel-hoi-an` is a demo outside the incident format: a 3-day travel itinerary for Hoi An (about 60 seconds). It uses `"style": "travel"` and turns off the channel signature (`"signature": false`).
- The sample episodes ship without a voiceover. Run `npm run tts -- <slug>` to generate `voice.mp3` and `captions.json`, then `npm run render -- <slug>`.

## Other commands

```bash
npm run new:episode -- <slug> [--style <name>]   # starter script.json
npm run new:style -- <name> [--from travel] [--accent "#RRGGBB"] [--labels "A,B,C,D,E"] [--default]
npm run style:sheet -- <name>   # out/style-<name>.png: every scene type in that style
npm test          # tests for the alignment → subtitles conversion, icon set, style readability
npm run icons     # redraw docs/icons.svg after adding icons
npm run typecheck
```

## Page branding images (avatar, cover)

Built with Remotion Still in `src/brand/`, using the colors and fonts of the `tech` style (`src/styles/tech.ts`). The artwork is specific to Black Box IT: redo it for your channel (see [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md)).

```bash
npm run brand            # exports out/brand/*.png
# in a cloud container: npm run brand -- --browser-executable=/opt/pw-browsers/chromium_headless_shell
```

- `Avatar` 1080×1080, 3 variants (`variant`: `pulse`, `led`, `prompt`). Facebook crops it to a circle, so keep the design inside the central circle.
- `YoutubeBanner` 2560×1440 for the YouTube channel; content sits inside the 1546×423 safe area in the middle (`YT_SAFE`). Shares the avatar.
- `Cover` 1640×856. Desktop only shows the y 116–740 band, mobile only shows x 59–1581; content sits inside `COVER_SAFE`. The `cover-safe-area.png` file draws these areas for checking.
