# script-reels

English | [Tiếng Việt](README.vi.md)

Build narrated vertical videos in code with [Remotion](https://www.remotion.dev): write a script, generate the voiceover, and the diagrams, timelines, captions and motion are drawn for you. Works for any topic on Facebook Reels, TikTok and YouTube Shorts.

> **Starting from real photos and footage instead?** Use the sister project [depth-reels](https://github.com/jackynote/depth-reels), which turns photos and clips you already have into a cinematic video.

The animation code stays fixed here. Each new episode only needs you to **write `script.json`**, **generate the voiceover**, then **render**.

- Vertical 1080 × 1920 frame, 30 fps, duration calculated automatically from the voiceover.
- 5-part structure: hook (counting number) → context (box diagram + flowing data) → events (timeline at the top, boxes turn red on failure) → root cause (circle the failure point) → lesson (checklist + closing question).
- Burned-in subtitles follow ElevenLabs' per-character timestamps; the word being spoken changes color.
- **A visual style per domain** (`"style"` in `script.json`): `tech` (dark terminal look, green accent) or `travel` (warm dusk palette, lantern amber, rounded shapes). Add your own with `npm run new:style`.
- Animated backgrounds (node network, perspective grid, scrolling logs, color blobs, drifting lights, rolling waves, or your own video), one accent color per style, **red is used only for errors** (scenes with an error get a flashing red frame border). Fonts Be Vietnam Pro (text) and JetBrains Mono (numbers) are bundled in `public/fonts` (OFL license), so rendering needs no network.
- Safe areas are left at the top, bottom and right edge for the Reels UI.
- Stick figures that act out the story in time with the narration (`stick` scenes): 28 poses, 12 faces, 17 props, all drawn in code.
- Photos with a slow Ken Burns zoom, as a scene background or a full-frame `photo` scene; `npm run photos` finds free photos on Wikimedia Commons, downloads them and credits them on screen.
- No third-party logos, screenshots or clips: every graphic is drawn in code, and photos come from free licenses with credits. Illustration icons are Lucide line icons (ISC), with no brand icons.

## Demo

Two videos built on this template, each in its own domain style. The previews run at 2× speed without sound; click one to watch the full video.

<table align="center">
  <tr>
    <td align="center"><a href="public/demo/02-en-fewer-vs-less.mp4"><img src="public/demo/02-en-fewer-vs-less.gif" width="280" alt="Demo: fewer or less? A 45-second English tip video rendered with this template"></a></td>
    <td align="center"><a href="public/demo/03-travel-hoi-an.mp4"><img src="public/demo/03-travel-hoi-an.gif" width="280" alt="Demo: 3 days in Hoi An, a one-minute travel video with photos, a route map and a photo gallery"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Language tip</b> · 45 s · <code>language</code> style<br>headline, list, vocab card, quiz, wrong vs right (<a href="public/episodes/02-en-fewer-vs-less/script.json">script</a>)</td>
    <td align="center"><b>Travel</b> · 63 s · <code>travel</code> style<br>photos, route map, cards, gallery (<a href="public/episodes/03-travel-hoi-an/script.json">script</a>)</td>
  </tr>
</table>
<p align="center"><sub>Travel demo photos: Wikimedia Commons (CC0 / CC BY), credited on screen and listed in its <code>script.json</code>.</sub></p>

## Setup

Requires Node.js 18 or later.

```bash
npm install
cp .env.example .env      # then fill in ELEVENLABS_API_KEY
npm run dev               # open Remotion Studio to preview
```

`.env` is already in `.gitignore`. Never commit your API key.

Try it right away: the two demo episodes come with their voiceover, so they render without an API key.

```bash
npm run render -- 02-en-fewer-vs-less     # → out/02-en-fewer-vs-less.mp4
npm run render -- 03-travel-hoi-an        # downloads its photos from Wikimedia Commons first
```

## Make it yours

**Using Claude?** Open this repo in Claude Code and say: *"Set up this repo as a channel about [your topic], in [language], then suggest the first episodes."* Claude follows [CLAUDE.md](CLAUDE.md): it makes a matching style, names the channel and proposes five videos to start with.

The template ships set up for a tech-incident channel. To adapt it to your own subject (channel name, a visual style for your domain, section labels, a starter episode), follow **[docs/CUSTOMIZE.md](docs/CUSTOMIZE.md)**. In short:

```bash
npm run new:style -- food --accent "#FFB000" --labels "FOOD,WHERE,THE DISHES,MUST TRY,TIPS" --default
npm run dev                                   # open "StyleSheet", set style = food, tune src/styles/food.ts live
npm run new:episode -- 01-street-food-saigon  # starter script.json with TODOs
```

## Making a new episode

### 1. Create the episode folder

```bash
npm run new:episode -- 04-my-episode [--style travel] [--recipe story|places|explainer|stick]
```

This creates `public/episodes/04-my-episode/script.json` with all five sections and `TODO` placeholders. The recipe picks the layouts: `story` (boxes, arrows, timeline, one box circled; the default), `places` (photos, route map, photo cards, gallery), `explainer` (icon cards and lists, no photos needed) or `stick` (stick figures act out a short story, no photos needed). See "Recipes" in [docs/CUSTOMIZE.md](docs/CUSTOMIZE.md#recipes-a-sample-episode-for-each-domain). You can also copy an existing episode folder (then delete its `voice.mp3`, `captions.json` and `tts-response.json`).

The folder name (slug) is the name used in every command below.

### 2. Write `script.json`

Each scene has a `type`, a `section`, `text` (the narration) and `visual` (the picture). You don't need to write timings: once the voice is generated, each scene's timing is taken from the actual voiceover.

```jsonc
{
  "id": "04-my-episode",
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
| | `headline`, `highlight` | Instead of `counter`: a short line of text popping in word by word, with the `highlight` phrase in the accent color |
| | `subline` | Small text under the number |
| `diagram` | `boxes` | Up to 5 boxes, stacked vertically, joined by arrows |
| | `flow` | Data dots moving between boxes (default `true`) |
| | `error` | Label of the failing box: the box turns red, and the arrows after it turn red |
| | `highlight` | Label of the box to circle (the root cause) |
| | `timeline` | `marks` (the time points) and `active` (the current point, counting from 0) |
| | `note` | One emphasis line under the diagram |
| `lesson` | `checklist` | Up to 4 lines, shown one by one. Each line is a string, or `{ "text", "icon" }` |
| | `question` | The closing question of the video |

### More layouts: cards, routes, photo galleries

Mix these in so every scene doesn't look the same. Like the other scene types, each one works with any `section`.

| What | How | Look |
|---|---|---|
| Photo in a box | `{ "label": "Beach time", "sub": "An Bang", "photo": "beach.jpg" }` | A photo thumbnail takes the icon's place in a `diagram` box |
| Cards | `"visual": { "layout": "grid", "boxes": [ ... ] }` on a `diagram` | 2-column cards (up to 4), each with a large photo or icon on top and the label below, no arrows. `error`, `highlight`, `timeline` and `note` still work |
| Route | `{ "type": "route", "visual": { "vehicle": "car", "stops": [ { "label", "sub", "icon" or "photo" } ] } }` | A path winds through 2–5 stops, the vehicle icon travels along it and each stop's pin pops in as it passes. For a trip, or any step-by-step journey |
| Gallery | `{ "type": "gallery", "visual": { "items": [ { "photo": "a.jpg", "caption": "My Son" } ], "timeline": {...} } }` | 2–4 photos as tilted prints dropping in one by one over the scene, with captions |
| Photo | `{ "type": "photo", "photo": "a.jpg", "visual": { "title", "subline", "icon" } }` | The photo full-frame with a title (see "Photos") |
| Decor | `decor` in the style (`src/styles/<name>.ts`) | Small icons drifting faintly around the frame edges in every scene. `travel` has planes, compasses, boats; `tech` has none |

```jsonc
{ "type": "route", "section": "context", "text": "...",
  "visual": { "vehicle": "car", "stops": [
    { "label": "Da Nang", "sub": "Fly in here", "icon": "plane" },
    { "label": "Hoi An", "sub": "UNESCO old town", "photo": "riverside.jpg" },
    { "label": "An Bang", "sub": "Nearby beach", "photo": "an-bang-beach.jpg" } ] } }
```

The Hoi An sample episode uses all of them. To see every scene type in your style at once, open the **StyleSheet** composition in Studio.

### Language and tip scenes: lists, vocab cards, quizzes

For lessons and tips (languages, how-to, quick facts). The `language` style has labels for them (`tip`, `vocab`, `quiz`, `answer`, `mistake`, `recap` as `section`); any other section name shows in capitals. The fewer-vs-less demo uses all of them.

| What | How | Look |
|---|---|---|
| Headline hook | `{ "type": "hook", "visual": { "headline": "fewer or less?", "highlight": "fewer", "subline": "..." } }` | Words pop in one by one, the highlight in the accent color |
| List | `{ "type": "list", "visual": { "items": [ { "label", "sub", "icon" } ], "reveal": 1, "active": 0 } }` | Up to 4 numbered cards. `reveal` shows the first n, `active` lights one. Repeat the same items in the next scene with `reveal: 2` and it builds up without a fade |
| Vocab card | `{ "type": "vocab", "visual": { "word", "ipa", "pos", "meaning", "example", "note" } }` | Dictionary card; the example sentence highlights the word |
| Quiz | `{ "type": "quiz", "visual": { "question": "There are ___ cars...", "options": ["less", "fewer"], "answer": 1, "reveal": false } }` | Options pop in, a countdown ring runs. Repeat it with `"reveal": true` and `"explain"` for the answer: the blank fills in, the right option gets a tick |
| Wrong vs right | `{ "type": "compare", "visual": { "wrong": "less people", "right": "fewer people", "why": "..." } }` | The wrong version is struck through, the right one slides in below |
| Recap | `{ "type": "recap", ... }` | Same as `lesson` (checklist + question) |
| Keywords | `"keywords": ["fewer"]` on any scene | Those words are underlined in the subtitles while the scene plays |

### Stick figures

A `stick` scene has stick figures act the story out. Pick it per scene and mix it with the other layouts, or tell a whole episode with it. Characters, poses, faces and props are already drawn and take the colors of the episode's style, so you only write `script.json`.

<p align="center"><img src="public/demo/04-stick-backup.gif" width="280" alt="Preview: stick figures act out a laptop crash, a colleague asking about the backup, and a robot saving a copy"></p>

| Use it when | Use something else when |
|---|---|
| Someone does something: types, gets a scam text, panics, runs over, pulls a door | You explain a structure or a data flow: `diagram` or `route` is clearer |
| Software lets a mistake through: let the `robot` play the tool, so no person gets the blame | The number is the shock: `hook` with a `counter` |
| The audience doesn't know the subject and should get it at a glance | You close the episode: `lesson` or `recap` |

- One action per scene, 2 or 3 figures at most, and a new pose about every second so the picture never sits still.
- The less text in the picture the better: let poses and faces tell it.
- Details made up for the picture (how many people, the time on the clock) belong in `estimates`.

**Every name below is drawn in [`docs/sticks.svg`](docs/sticks.svg).** A misspelled name is flagged by `npm run check`, with the valid ones.

| Field | Values |
|---|---|
| `look` | `engineer` (headset), `colleague` (glasses, bun), `person`, `villain` (masked, red), `robot` (software, tools) |
| `pose` | Still: `stand`, `guard`, `inspect`, `listen`, `doze`, `check-watch`, `catch-breath` · Busy: `type`, `press-enter`, `tap-phone`, `shake-phone`, `hold-up`, `thumbs-up`, `point`, `show-card`, `reach`, `pull` · Moving (with `x`): `run`, `sneak`, `carry`, `skid` · Feelings: `startle`, `panic`, `duck`, `fall`, `shrug`, `relief`, `cheer` |
| `face` | `neutral`, `focused`, `happy`, `confident`, `shocked`, `worried`, `annoyed`, `straining`, `curious`, `asleep`, `sly`, `dazed` |
| `hold` | `laptop` (no signal), `phone`, `toolbox`, `card`, `cup`, `sack`, `tape`. `null` = put it down |
| `effect` | `sweat`, `exclaim`, `question`, `stars`, `burst` |
| Others | `facing` 1 = right, -1 = left · `move` = seconds to walk to `x` · `grab` = point the hands hold on to · `glitch` = the robot malfunctions · `hide` = fade out · `size` defaults to 440 |

| Prop `kind` | `state` (the first is the default) | Usual `size` |
|---|---|---|
| `network` connected data centers | `running`, `cut` | 800 (width) |
| `desk` standing desk with a laptop; `flip: true` for someone on its right | `running`, `error` | 440, same as the figure |
| `gate` checkpoint | `closed`, `open` | 330 |
| `token` a command on the move | `hidden`, `shown`, `error` | 112 |
| `bug` a bug; `on` = ride on figure n's head (from 0) | `shown`, `hidden` | 74 |
| `link` a remote connection that is cut | `cut` | 440 |
| `datacenter` building; `locks` = locks opened so far | `locked`, `open`, `dark` | 800, or 300 in the distance |
| `clock` wall clock (`lines`: `["8:05"]`) | `still`, `running`, `midnight` | 210 |
| `toolbox` toolbox on the floor | `hidden`, `shown` | 440, same as the figure |
| `phone` large phone | `video`, `alert`, `infected`, `lock-screen` | 620 |
| `board` up to 4 lines (`lines`) | `shown`, `hidden`, `pick-1` to `pick-4`, `error-1` to `error-4` | 460 |
| `bubble` speech bubble (`lines`) | `hidden`, `shown`, `error` | 380 |
| `calendar` page that flips (`lines`) | `before`, `after` | 330 |
| `siren` alarm light | `off`, `on` | 120 |
| `item` something small, `icon`: `key`, `photo`, `note`, `coin`, `message` | `shown`, `hidden` | 110 |
| `picture` photo with data hidden inside | `plain`, `revealed` | 420 |
| `window` the city at night | `night`, `fireworks` | 460 |

Coordinates are on the 1080 × 1920 frame. Figures already stand on the floor and only need `x`; keep it between 150 and 850. Things hanging higher up also need `y`, between 350 and 700.

```jsonc
{ "type": "stick", "section": "events", "background": "plain",
  "text": "A strange text arrives. She taps the link, and the phone locks up.",
  "visual": {
    "actors": [
      { "look": "colleague", "x": 330, "steps": [
        { "at": 0, "pose": "tap-phone", "face": "focused", "hold": "phone" },
        { "at": "taps the link", "face": "confident" },
        { "at": "locks up", "pose": "startle", "face": "shocked", "effect": "burst", "hold": null },
        { "at": "locks up +0.6", "pose": "panic", "effect": "sweat" } ] } ],
    "props": [
      { "kind": "phone", "x": 700, "y": 700, "size": 620, "steps": [ { "at": "locks up", "state": "alert" } ] } ] } }
```

Make `at` a phrase from the narration, optionally plus or minus seconds, and the action follows the real voiceover. A plain number is seconds from the start of the scene.

To start: `npm run new:episode -- <slug> --recipe stick`. A complete example is `public/episodes/04-stick-backup`. For a new pose or prop, add it in `src/scenes/stick/`, then run `npm run sticks` to redraw the reference sheet.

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

### Photos

A scene can show a still photo as its background, with a slow Ken Burns zoom. A `photo` scene shows the photo full-frame with a title: the picture is the content. Good for travel, food, places, products.

```jsonc
{ "type": "diagram", "text": "...", "photo": "old-town.jpg", "visual": { "boxes": ["..."] } },
{ "type": "photo", "section": "rootcause", "text": "...", "photo": "lantern-boats.jpg",
  "visual": { "title": "Lantern boat", "subline": "Book it for sunset", "icon": "sailboat" } }
```

| Field | Meaning |
|---|---|
| `src` | File name in `public/episodes/<episode>/photos/` (`.jpg`, `.jpeg`, `.png`, `.webp`) |
| `dim` | Darkening overlay 0–1. Default 0.5 behind text, 0.15 in a `photo` scene |
| `blur` | Blur (px), default 0 |
| `zoom` | `"in"` (default), `"out"` or `"none"` |
| `focus` | Which part of a wide photo the tall frame shows: 0 = left edge, 0.5 = center (default), 1 = right edge |

Short form `"photo": "file.jpg"`, or an object: `"photo": { "src": "file.jpg", "focus": 0.3, "zoom": "out" }`.

**Finding free photos and crediting them.** Each episode lists its photos at the top of `script.json`, with where to download them and how to credit them:

```jsonc
"photos": {
  "old-town.jpg": { "url": "https://upload.wikimedia.org/...", "author": "xiquinhosilva", "license": "CC BY 2.0",
                    "source": "https://commons.wikimedia.org/wiki/File:..." }
}
```

```bash
npm run photos -- <slug> --add "File:Name on Commons.jpg" --as old-town.jpg   # fills in url, author, license
npm run photos -- <slug>                                                      # downloads missing photos, prints credits
```

- **Wikimedia Commons** (commons.wikimedia.org) is the easiest source: millions of photos of places, food and culture, and `--add` reads the license for you. It accepts CC0, public domain, CC BY and CC BY-SA. Browse a place's category (for example "Category:Quality images of Hoi An") to find good shots.
- **Unsplash, Pexels, Pixabay**: free to use, credit not required. Download the photo yourself, put it in the `photos/` folder, and still add an entry (`"license": "Unsplash License"`, the photo page as `source`) so the next person knows where it came from.
- CC BY and CC BY-SA require credit. The template shows a small `Photo: author · license` line on screen for every photo listed in `photos`, and `npm run photos` prints the credits to paste into the video description. Prefer CC0 and CC BY: CC BY-SA asks that adaptations be shared under the same license.
- Don't use photos from Google Images, Instagram or travel sites unless the license says you may.
- The `photos/` folder is gitignored: photos never go into the repo, only their URLs and credits. After cloning, run `npm run photos -- <slug>` once. `npm run check` warns about photos not downloaded yet or listed without credits.
- Use photos at least 1920 px on the long side; `--add` fetches a 3840 px version when the original is that big.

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
npm run check -- 01-knight-capital
```

Flags sentences of 20 words or more, a hook longer than about 3 seconds, a duration outside 60–90 seconds, `error`/`highlight` that don't match a box, an `icon` name that isn't in the icon set, unopened sources in an episode not marked `unverified`, and a `broll` with a bad format or a missing clip file (a warning only, since clips aren't in the repo; render fails if one is missing).

Preview right away with `npm run dev` (without a voiceover, subtitles and timings use an estimate of about 2.5 words per second).

### 4. Generate the voiceover

```bash
npm run tts -- 01-knight-capital --dry-run   # print the narration that would be sent
npm run tts -- 01-knight-capital             # call ElevenLabs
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
npm run captions -- 01-knight-capital                    # reads tts-response.json
npm run captions -- 01-knight-capital path/to/response.json
```

Note: if you change `text` you must generate the voice again, because subtitles take their words from the alignment of the recorded reading.

### 5. Render

```bash
npm run render -- 01-knight-capital
```

The video goes to `out/01-knight-capital.mp4`. You can add `remotion render` flags after the slug, for example `--crf=18`.

To make the video play faster, add `--speed`:

```bash
npm run render -- 01-knight-capital --speed 1.25
```

This renders as usual, then also creates `out/01-knight-capital-1.25x.mp4` (picture and sound sped up together, voice pitch preserved). The original file is kept. Accepts 0.5 to 2.0. Uses `ffmpeg` on your machine if present, otherwise the ffmpeg bundled with Remotion (`npx remotion ffmpeg`). It doesn't touch `voice.mp3` or `captions.json`.

### Background music

Background music plays quietly under the voiceover for the whole video: fades in over the first second, fades out over the last 2 seconds, loops if the music is shorter than the video, and is cut when the video ends. With no music file, rendering works as before.

Where to put the music file:
- `public/episodes/<episode>/music.mp3`: music for one episode (takes priority).
- `public/music/default.mp3`: the channel's shared music, used for every episode without its own.

Both locations are in `.gitignore`, so music isn't pushed to the repo. Only use music you have the right to use.

```bash
npm run render -- 01-knight-capital                                # finds music as described above
npm run render -- 01-knight-capital --music music/lofi.mp3         # another file inside public/
npm run render -- 01-knight-capital --music ~/Downloads/track.mp3  # any file on your machine
npm run render -- 01-knight-capital --music none                   # no music
npm run render -- 01-knight-capital --music-volume 0.08            # quieter (default 0.12)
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
  scenes/Photo.tsx      full-frame photo with a title
  scenes/Gallery.tsx    photos as prints dropping in
  scenes/Route.tsx      winding path from stop to stop with a travelling icon
  scenes/Stick.tsx      stick figures acting out the story (scenes/stick/: poses, faces, props, stage)
  lib/cues.ts           finds when a phrase is spoken, to time actions to the narration
  lib/photos.ts         scene photos → Ken Burns image backgrounds, credit lines
  components/           animated backgrounds, section tags, subtitles, "draft" banner, background music, icons
scripts/
  tts.ts                calls ElevenLabs, saves voice.mp3 + captions.json
  alignment-to-captions.ts  with-timestamps response → captions.json
  check-episode.ts      checks a script
  render.mjs            renders one episode
  icon-sheet.ts         draws docs/icons.svg (npm run icons)
  stick-sheet.ts        draws docs/sticks.svg (npm run sticks)
docs/
  icons.svg             icon name reference sheet
  sticks.svg            stick figure reference sheet: characters, poses, faces, props
public/
  fonts/                Be Vietnam Pro, JetBrains Mono (OFL)
  backgrounds/          your background videos (optional)
  music/                default.mp3: the channel's shared background music (optional, gitignored)
  episodes/<slug>/      script.json, voice.mp3, captions.json, music.mp3 and broll/ (optional, gitignored)
```

## Safe areas

Defined in `src/theme.ts` (`SAFE`): top 220 px, bottom 420 px, left 72 px, right 150 px. Subtitles sit just above the bottom area. If you run an episode as an ad, Meta recommends leaving about 35% at the bottom: raise `bottom` to about 670.

## Sample episodes

- `public/episodes/01-knight-capital` is an incident episode (`tech` style), with its sources listed in `script.json`. Check the figures against those sources before publishing anything based on them. It has no voiceover: `npm run render` gives a silent video with estimated timings until you run `npm run tts -- 01-knight-capital`.
- `public/episodes/02-en-fewer-vs-less` is an English tip (about 45 seconds, `language` style): headline hook, a list that builds up, a vocab card, a quiz and its answer, wrong vs right, recap. It has its own signature scene ("Helik") in place of the channel's.
- `public/episodes/03-travel-hoi-an` is a 3-day travel itinerary for Hoi An (about 60 seconds, `travel` style) with ten CC0 / CC BY photos from Wikimedia Commons and every photo layout: route, cards, photo thumbnails, gallery, full-frame photo. It turns off the channel signature (`"signature": false`).
- `public/episodes/04-stick-backup` is a short fictional story about a laptop with no backup (about 60 seconds, `tech` style), told mostly with stick figures. It has no voiceover yet: it renders silent, with estimated timings, until you run `npm run tts -- 04-stick-backup`.
- 02 and 03 ship with their voiceover (`voice.mp3`, `captions.json`), so `npm run render -- <slug>` works right after cloning. Photos aren't in git: `npm run render` downloads them first (or run `npm run photos -- 03-travel-hoi-an`).

## Other commands

```bash
npm run new:episode -- <slug> [--style <name>] [--recipe <kind>]   # starter script.json
npm run photos -- <slug> [--add "File:..." --as name.jpg]   # download photos / add one from Wikimedia Commons
npm run new:style -- <name> [--from travel] [--accent "#RRGGBB"] [--labels "A,B,C,D,E"] [--default]
npm run style:sheet -- <name>   # out/style-<name>.png: every scene type in that style
npm test          # tests for the alignment → subtitles conversion, icon set, style readability
npm run icons     # redraw docs/icons.svg after adding icons
npm run sticks    # redraw docs/sticks.svg after adding poses or props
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
