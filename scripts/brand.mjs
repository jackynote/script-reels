// Exports the avatar (3 variants) and the fanpage cover image to out/brand/*.png
// Usage: npm run brand [extra remotion still flags, e.g. --browser-executable=...]
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const extra = process.argv.slice(2);
mkdirSync("out/brand", { recursive: true });
const jobs = [
  ["Avatar", "avatar-a-pulse", { variant: "pulse" }],
  ["Avatar", "avatar-b-led", { variant: "led" }],
  ["Avatar", "avatar-c-prompt", { variant: "prompt" }],
  ["Cover", "cover", { showSafeArea: false }],
  ["Cover", "cover-safe-area", { showSafeArea: true }],
  ["YoutubeBanner", "youtube-banner", { showSafeArea: false }],
  ["YoutubeBanner", "youtube-banner-safe-area", { showSafeArea: true }],
];
for (const [id, name, props] of jobs) {
  const propsFile = `out/brand/${name}.props.json`;
  writeFileSync(propsFile, JSON.stringify(props));
  const r = spawnSync(
    "npx",
    ["remotion", "still", "src/index.ts", id, `out/brand/${name}.png`, `--props=${propsFile}`, ...extra],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  if (r.status !== 0) process.exit(r.status ?? 1);
}
