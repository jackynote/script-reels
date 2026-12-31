# script-reels: guide for Claude

This repo turns a `script.json` into a narrated vertical video (1080 × 1920). The person using it is often not a developer: they want a channel about their own subject. Do the setup for them and speak plainly, in the language they write in.

Details live in the docs; read the part you need instead of guessing:

- `README.md` / `README.vi.md`: every `script.json` field, commands, photos, b-roll, music, safe areas.
- `docs/CUSTOMIZE.md` / `docs/CUSTOMIZE.vi.md`: channel name, styles, recipes, turning a topic into the 5 parts.

## First run: set up the channel

The channel is not set up yet when `name` in `src/series.ts` is still `BLACK BOX IT`. When the person asks to start, or asks for a video while that is the case, do this first. If they really do want the sample channel, skip it.

1. **Learn the subject.** You need: the topic, the audience, the narration language and the channel name. Take what they already said (in the chat, the project instructions or attached files), propose the rest yourself, and ask about everything still missing in one message. Never ask one question at a time.
2. **Install.** `npm install`, then `cp .env.example .env` if `.env` doesn't exist.
3. **Make a style that fits the topic.** Pick an accent color with a reason (food: warm amber; health: fresh green; finance: calm blue) and five short section labels in the narration language:
   `npm run new:style -- <name> --accent "#RRGGBB" --labels "HOOK,CONTEXT,EVENTS,KEY POINT,LESSON" --default`
   Then open `src/styles/<name>.ts` and tune the colors, `background`, `signatureIcon` and `decor`: a copied style keeps the source style's icons (planes and compasses for `travel`). Icon names are in `src/icons.ts`.
4. **Name the channel.** Set `name`, `tagline` and `signature` in `src/series.ts`, in the narration language.
5. **Set the language.** In `.env`, set `ELEVENLABS_LANGUAGE`. For a language other than English, the person must also choose a voice that speaks it and set `ELEVENLABS_VOICE_ID`.
6. **Check and show it.** `npm test`, then `npm run style:sheet -- <name>`. Look at the image yourself, fix what is hard to read, then show it to the person.
7. **Suggest five first episodes.** For each: a title, the hook number, the recipe (`story`, `places`, `explainer` or `stick`) and why this audience would care. Mark the one you would start with. Then wait for their pick.

## Making an episode

1. `npm run new:episode -- <slug> --recipe <recipe>`.
2. Write the script: 60–90 seconds, sentences under 20 words, everyday words. Only use figures from sources you opened and read; list them in `sources`. Keep `"unverified": true` until that is done, and put anything uncertain in `estimates`.
   For a story about people, use `stick` scenes (stick figures that act it out). Take names only from "Stick figures" in the README, look at `docs/sticks.svg`, and tie each `at` to a phrase in `text`.
3. `npm run check -- <slug>` and fix what it reports. `error` and `highlight` must match a box label exactly.
4. Show the person the script before spending voice credits.
5. `npm run tts -- <slug>` once they approve. Reuse the existing `voice.mp3` when the narration text hasn't changed.
6. `npm run render -- <slug>` (add `--speed 1.25` for a faster pace). Look at several frames of the result. You can't hear the voiceover, so ask the person to listen before it is posted.

Where to run: `tts` needs access to `api.elevenlabs.io`, and `render` may download a browser the first time. If a cloud environment blocks either, run that step on the person's computer.

## Posting

The repo only makes the video file. If you have browser tools and the person asks you to post:

- Post only after the person has confirmed the video, the time and each platform.
- Check that the page or channel name is the right one, and that the video isn't already posted or scheduled.
- Stop at sign-ins, verification codes and new terms: the person does those.
- Don't turn on paid promotion, change page settings or delete posts unless asked.
- If the upload tool has a size limit, compress a copy and keep the original.

## Rules

- The ElevenLabs key lives only in `.env`. Never print it, commit it or ask the person to paste it in chat; tell them which line of `.env` to fill in.
- Don't use third-party logos, screenshots or clips. Photos need a free license and an entry in `photos`.
- For security incidents, explain the mechanism and the defense, never steps or code someone could follow to attack. Don't blame individuals.
- For health, money or legal topics, keep to sourced general information and don't give personal advice.
- Don't edit animation code in `src/scenes/` or `src/components/` for a normal episode; change `script.json` or the style.
- Before changing code, note that `npm test` and `npm run typecheck` must stay green.
