/**
 * Converts an ElevenLabs /with-timestamps response into captions.json.
 * Use it when you already have a response (e.g. you generated the voiceover by hand,
 * or edited script.json without changing the narration) to avoid calling the API again.
 *
 *   npm run captions -- 01-knight-capital                      # reads tts-response.json in the episode folder
 *   npm run captions -- 01-knight-capital path/to/response.json
 *
 * The input file can be the full response ({ audio_base64, alignment, ... })
 * or just the alignment object ({ characters, character_start_times_seconds, character_end_times_seconds }).
 * The narration in script.json must exactly match the text sent to ElevenLabs.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { episodeDir, writeCaptions } from "./lib.ts";

const [slug, input] = process.argv.slice(2);
if (!slug) {
  console.error("Usage: npm run captions -- <episode-slug> [response.json]");
  process.exit(1);
}
const path = input ?? join(episodeDir(slug), "tts-response.json");
const { out, captions } = writeCaptions(slug, JSON.parse(readFileSync(path, "utf8")));
console.log(`Wrote ${out}: ${captions.words.length} words, ${captions.scenes.length} scenes, ${captions.durationInSeconds}s`);
