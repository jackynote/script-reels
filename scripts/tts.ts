/**
 * Generates the voiceover + timestamps from ElevenLabs for an episode.
 *
 *   npm run tts -- 01-knight-capital
 *   npm run tts -- 01-knight-capital --model eleven_flash_v2_5
 *   npm run tts -- 01-knight-capital --dry-run     # only print the narration, don't call the API
 *
 * Output in public/episodes/<slug>/:
 *   voice.mp3           voiceover
 *   captions.json       word-level subtitles + per-scene timestamps
 *   tts-response.json   raw response (gitignored), so `npm run captions` can be rerun without spending credits
 *
 * The API key comes from the ELEVENLABS_API_KEY environment variable (or the .env file); never commit it.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { episodeDir, loadDotEnv, narrationOf, readScript, writeCaptions } from "./lib.ts";

const SERIES_VOICE_ID = "7S3KNdLDL7aRgBVRQb1z";
/** Models that support Vietnamese. Multilingual v2 does NOT support Vietnamese. */
const VI_MODELS = ["eleven_v3", "eleven_flash_v2_5", "eleven_turbo_v2_5"];
/** Only the v2.5 models accept the language_code parameter to force the language. */
const LANGUAGE_CODE_MODELS = ["eleven_flash_v2_5", "eleven_turbo_v2_5"];

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith("--"));
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

if (!slug) {
  console.error("Cách dùng: npm run tts -- <slug-tập> [--model eleven_v3] [--dry-run]");
  process.exit(1);
}

loadDotEnv();
const script = readScript(slug);
const text = narrationOf(script);
const model = flag("model") ?? process.env.ELEVENLABS_MODEL_ID ?? "eleven_v3";
const voiceId = process.env.ELEVENLABS_VOICE_ID || SERIES_VOICE_ID;

console.log(`Tập: ${script.title}`);
console.log(`Giọng: ${voiceId} · Model: ${model} · ${text.length} ký tự`);
if (!VI_MODELS.includes(model)) {
  console.warn(`Cảnh báo: ${model} có thể không hỗ trợ tiếng Việt. Nên dùng: ${VI_MODELS.join(", ")}`);
}

if (args.includes("--dry-run")) {
  console.log("\n" + text);
  process.exit(0);
}

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("Thiếu ELEVENLABS_API_KEY. Đặt trong biến môi trường hoặc file .env (xem .env.example).");
  process.exit(1);
}

const url = new URL(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps`);
url.searchParams.set("output_format", "mp3_44100_128");

const body: Record<string, unknown> = { text, model_id: model };
if (LANGUAGE_CODE_MODELS.includes(model)) body.language_code = "vi";

const res = await fetch(url, {
  method: "POST",
  headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify(body),
});
if (!res.ok) {
  console.error(`ElevenLabs trả lỗi ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const json = (await res.json()) as { audio_base64: string; alignment?: unknown };

const dir = episodeDir(slug);
writeFileSync(join(dir, "voice.mp3"), Buffer.from(json.audio_base64, "base64"));
writeFileSync(join(dir, "tts-response.json"), JSON.stringify(json));
const { out, captions } = writeCaptions(slug, json);

console.log(`Đã lưu voice.mp3 (~${captions.durationInSeconds.toFixed(1)} giây) và ${out}`);
captions.scenes.forEach((s, i) =>
  console.log(`  Cảnh ${i + 1} (${script.scenes[i].type}): ${s.start.toFixed(2)}s → ${s.end.toFixed(2)}s`),
);
