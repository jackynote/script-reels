// Render một tập: npm run render -- 01-knight-capital [--speed 1.25] [--music <file|none>] [--music-volume 0.12]
//                 [thêm cờ của remotion render]
//
// --speed <số>  sau khi render xong, tạo thêm out/<slug>-<số>x.mp4 chạy nhanh (hoặc chậm) hơn,
//               hình và tiếng cùng tốc độ, tiếng giữ nguyên cao độ. File render gốc vẫn giữ.
//               Nhận từ 0.5 đến 2.0. Dùng ffmpeg trên máy; nếu không có thì dùng ffmpeg đi kèm Remotion.
//               Nhạc nền nằm sẵn trong file render nên cũng nhanh theo.
//
// Nhạc nền (chạy nhỏ dưới giọng đọc, fade vào/ra, tự lặp, tự cắt khi hết video):
//   không ghi cờ      tự dùng public/episodes/<slug>/music.mp3, nếu không có thì public/music/default.mp3,
//                     không có file nào thì render không nhạc như cũ.
//   --music <file>    chọn file khác: đường dẫn trong public/ (music/abc.mp3) hoặc file bất kỳ trên máy
//                     (được chép tạm vào public/.music-cache/, đã gitignore).
//   --music none      tắt nhạc nền.
//   --music-volume x  âm lượng 0..1, mặc định 0.12.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, relative, resolve } from "node:path";

const isWin = process.platform === "win32";
const [slug, ...args] = process.argv.slice(2);
if (!slug || slug.startsWith("--")) {
  console.error(
    "Cách dùng: npm run render -- <slug-tập> [--speed 1.25] [--music <file|none>] [--music-volume 0.12] [cờ của remotion render]",
  );
  process.exit(1);
}

// Tách các cờ của script này ra khỏi các cờ chuyển cho remotion render.
const OWN_FLAGS = { "--speed": "1.25", "--music": "music/default.mp3", "--music-volume": "0.12" };
const own = {};
const rest = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  const flag = Object.keys(OWN_FLAGS).find((f) => a === f || a.startsWith(`${f}=`));
  if (!flag) {
    rest.push(a);
  } else if (a === flag) {
    own[flag] = args[++i];
    if (own[flag] === undefined || own[flag].startsWith("--")) {
      console.error(`Thiếu giá trị cho ${flag}, ví dụ ${flag} ${OWN_FLAGS[flag]}`);
      process.exit(1);
    }
  } else {
    own[flag] = a.slice(flag.length + 1);
  }
}
let speed = own["--speed"] ?? null;
if (speed !== null) {
  const n = Number(speed);
  if (!Number.isFinite(n) || n < 0.5 || n > 2) {
    console.error(`--speed phải là số từ 0.5 đến 2.0 (nhận được: ${speed})`);
    process.exit(1);
  }
  speed = n;
}

if (!existsSync(`public/episodes/${slug}/script.json`)) {
  console.error(`Không thấy public/episodes/${slug}/script.json`);
  process.exit(1);
}
if (!existsSync(`public/episodes/${slug}/voice.mp3`)) {
  console.warn("Chưa có voice.mp3: video sẽ không có tiếng, phụ đề dùng thời gian ước tính.");
}

// Nhạc nền: đổi thành đường dẫn trong public/ để Remotion đọc được.
let musicVolume = null;
if (own["--music-volume"] !== undefined) {
  musicVolume = Number(own["--music-volume"]);
  if (!Number.isFinite(musicVolume) || musicVolume < 0 || musicVolume > 1) {
    console.error(`--music-volume phải là số từ 0 đến 1 (nhận được: ${own["--music-volume"]})`);
    process.exit(1);
  }
}
let music = null; // null = không có nhạc
const musicArg = own["--music"];
if (musicArg === "none") {
  music = null;
} else if (musicArg !== undefined) {
  const publicDir = resolve("public");
  const candidates = [resolve(musicArg), resolve(publicDir, musicArg)];
  const file = candidates.find((f) => existsSync(f));
  if (!file) {
    console.error(`Không thấy file nhạc nền: ${musicArg} (tìm cả trong public/)`);
    process.exit(1);
  }
  const rel = relative(publicDir, file);
  if (rel && !rel.startsWith("..") && !isAbsolute(rel)) {
    music = rel.split("\\").join("/");
  } else {
    // File nằm ngoài public/: chép tạm vào public/.music-cache/ (đã gitignore).
    mkdirSync("public/.music-cache", { recursive: true });
    copyFileSync(file, `public/.music-cache/${basename(file)}`);
    music = `.music-cache/${basename(file)}`;
  }
} else {
  music = [`episodes/${slug}/music.mp3`, "music/default.mp3"].find((p) => existsSync(`public/${p}`)) ?? null;
}
console.log(
  music
    ? `Nhạc nền: public/${music} (âm lượng ${musicVolume ?? 0.12})`
    : "Không có nhạc nền" + (musicArg === "none" ? " (--music none)." : "."),
);
// Ghi props ra file để tránh lỗi trích dẫn JSON trên Windows.
mkdirSync("out", { recursive: true });
const propsFile = `out/${slug}.props.json`;
writeFileSync(
  propsFile,
  JSON.stringify({ episode: slug, music: music ?? "none", ...(musicVolume !== null ? { musicVolume } : {}) }),
);
const output = `out/${slug}.mp4`;
const r = spawnSync(
  "npx",
  ["remotion", "render", "src/index.ts", "Episode", output, `--props=${propsFile}`, ...rest],
  { stdio: "inherit", shell: isWin },
);
if (r.status !== 0) process.exit(r.status ?? 1);
if (speed === null || speed === 1) process.exit(0);

// Đổi tốc độ file đã render: setpts cho hình, atempo cho tiếng (giữ cao độ).
const fast = `out/${slug}-${speed}x.mp4`;
const ffArgs = [
  "-y", "-i", output,
  "-filter_complex", `[0:v]setpts=PTS/${speed}[v];[0:a]atempo=${speed}[a]`,
  "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k",
  "-movflags", "+faststart",
  fast,
];
const hasFfmpeg = spawnSync("ffmpeg", ["-version"], { stdio: "ignore", shell: isWin }).status === 0;
console.log(`\nĐang tạo bản ${speed}x: ${fast}${hasFfmpeg ? "" : " (dùng ffmpeg đi kèm Remotion)"}`);
const f = hasFfmpeg
  ? spawnSync("ffmpeg", ffArgs, { stdio: "inherit", shell: isWin })
  : spawnSync("npx", ["remotion", "ffmpeg", ...ffArgs], { stdio: "inherit", shell: isWin });
if (f.status !== 0) {
  console.error(
    `Không tạo được ${fast}. Bản render gốc vẫn ở ${output}.\n` +
      "Kiểm tra ffmpeg: cài ffmpeg (macOS: brew install ffmpeg) hoặc chạy `npx remotion ffmpeg -version`.",
  );
  process.exit(f.status ?? 1);
}
console.log(`Xong: ${output} (gốc) và ${fast}`);
