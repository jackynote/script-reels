// Render an episode: npm run render -- 01-knight-capital [--speed 1.25] [--music <file|none>] [--music-volume 0.12]
//                    [extra remotion render flags]
//
// --speed <n>   after rendering, also create out/<slug>-<n>x.mp4 that plays faster (or slower);
//               video and audio change speed together, audio keeps its pitch. The original render is kept.
//               Accepts 0.5 to 2.0. Uses the system ffmpeg; falls back to the ffmpeg bundled with Remotion.
//               Background music is already baked into the render, so it speeds up too.
//
// Background music (plays quietly under the voiceover, fades in/out, loops, cut off when the video ends):
//   no flag           uses public/episodes/<slug>/music.mp3, else public/music/default.mp3;
//                     if neither exists, renders without music as before.
//   --music <file>    pick another file: a path inside public/ (music/abc.mp3) or any file on disk
//                     (copied temporarily into public/.music-cache/, which is gitignored).
//   --music none      disable background music.
//   --music-volume x  volume 0..1, default 0.12.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, relative, resolve } from "node:path";

const isWin = process.platform === "win32";
const [slug, ...args] = process.argv.slice(2);
if (!slug || slug.startsWith("--")) {
  console.error(
    "Usage: npm run render -- <episode-slug> [--speed 1.25] [--music <file|none>] [--music-volume 0.12] [remotion render flags]",
  );
  process.exit(1);
}

// Separate this script's own flags from the flags passed through to remotion render.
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
      console.error(`Missing value for ${flag}, e.g. ${flag} ${OWN_FLAGS[flag]}`);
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
    console.error(`--speed must be a number from 0.5 to 2.0 (got: ${speed})`);
    process.exit(1);
  }
  speed = n;
}

if (!existsSync(`public/episodes/${slug}/script.json`)) {
  console.error(`Not found: public/episodes/${slug}/script.json`);
  process.exit(1);
}
// Photos listed in script.json but not downloaded yet (they aren't in git): fetch them first.
{
  const script = JSON.parse(readFileSync(`public/episodes/${slug}/script.json`, "utf8"));
  const missing = Object.keys(script.photos ?? {}).filter((f) => !existsSync(`public/episodes/${slug}/photos/${f}`));
  if (missing.length) {
    console.log(`Downloading ${missing.length} photo(s) first (npm run photos -- ${slug})...`);
    const p = spawnSync("npx", ["tsx", "scripts/photos.ts", slug], { stdio: "inherit", shell: isWin });
    if (p.status !== 0) {
      console.error(`Could not download the photos. Try again with: npm run photos -- ${slug}`);
      process.exit(p.status ?? 1);
    }
  }
}
if (!existsSync(`public/episodes/${slug}/voice.mp3`)) {
  console.warn("No voice.mp3 yet: the video will have no audio, and subtitles use estimated timings.");
}

// Background music: convert to a path inside public/ so Remotion can read it.
let musicVolume = null;
if (own["--music-volume"] !== undefined) {
  musicVolume = Number(own["--music-volume"]);
  if (!Number.isFinite(musicVolume) || musicVolume < 0 || musicVolume > 1) {
    console.error(`--music-volume must be a number from 0 to 1 (got: ${own["--music-volume"]})`);
    process.exit(1);
  }
}
let music = null; // null = no music
const musicArg = own["--music"];
if (musicArg === "none") {
  music = null;
} else if (musicArg !== undefined) {
  const publicDir = resolve("public");
  const candidates = [resolve(musicArg), resolve(publicDir, musicArg)];
  const file = candidates.find((f) => existsSync(f));
  if (!file) {
    console.error(`Background music file not found: ${musicArg} (also looked in public/)`);
    process.exit(1);
  }
  const rel = relative(publicDir, file);
  if (rel && !rel.startsWith("..") && !isAbsolute(rel)) {
    music = rel.split("\\").join("/");
  } else {
    // File is outside public/: copy it temporarily into public/.music-cache/ (gitignored).
    mkdirSync("public/.music-cache", { recursive: true });
    copyFileSync(file, `public/.music-cache/${basename(file)}`);
    music = `.music-cache/${basename(file)}`;
  }
} else {
  music = [`episodes/${slug}/music.mp3`, "music/default.mp3"].find((p) => existsSync(`public/${p}`)) ?? null;
}
console.log(
  music
    ? `Background music: public/${music} (volume ${musicVolume ?? 0.12})`
    : "No background music" + (musicArg === "none" ? " (--music none)." : "."),
);
// Write props to a file to avoid JSON quoting issues on Windows.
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

// Change the speed of the rendered file: setpts for video, atempo for audio (keeps pitch).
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
console.log(`\nCreating the ${speed}x version: ${fast}${hasFfmpeg ? "" : " (using the ffmpeg bundled with Remotion)"}`);
const f = hasFfmpeg
  ? spawnSync("ffmpeg", ffArgs, { stdio: "inherit", shell: isWin })
  : spawnSync("npx", ["remotion", "ffmpeg", ...ffArgs], { stdio: "inherit", shell: isWin });
if (f.status !== 0) {
  console.error(
    `Could not create ${fast}. The original render is still at ${output}.\n` +
      "Check ffmpeg: install it (macOS: brew install ffmpeg) or run `npx remotion ffmpeg -version`.",
  );
  process.exit(f.status ?? 1);
}
console.log(`Done: ${output} (original) and ${fast}`);
