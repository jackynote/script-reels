/**
 * Chuyển response /with-timestamps của ElevenLabs thành captions.json.
 * Dùng khi đã có response (ví dụ tạo giọng bằng tay, hoặc sửa script.json
 * mà không đổi lời thoại) để khỏi gọi API lại.
 *
 *   npm run captions -- 01-knight-capital                      # đọc tts-response.json trong thư mục tập
 *   npm run captions -- 01-knight-capital path/to/response.json
 *
 * File đầu vào có thể là response đầy đủ ({ audio_base64, alignment, ... })
 * hoặc chỉ object alignment ({ characters, character_start_times_seconds, character_end_times_seconds }).
 * Lời thoại trong script.json phải khớp đúng văn bản đã gửi lên ElevenLabs.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { episodeDir, writeCaptions } from "./lib.ts";

const [slug, input] = process.argv.slice(2);
if (!slug) {
  console.error("Cách dùng: npm run captions -- <slug-tập> [response.json]");
  process.exit(1);
}
const path = input ?? join(episodeDir(slug), "tts-response.json");
const { out, captions } = writeCaptions(slug, JSON.parse(readFileSync(path, "utf8")));
console.log(`Đã ghi ${out}: ${captions.words.length} từ, ${captions.scenes.length} cảnh, ${captions.durationInSeconds}s`);
