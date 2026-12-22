// Export the "StyleSheet" composition (every scene type in one style) to out/style-<name>.png
// Usage: npm run style:sheet -- <name> [extra remotion still flags]
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const [name, ...extra] = process.argv.slice(2);
if (!name || name.startsWith("--")) {
  console.error("Usage: npm run style:sheet -- <style-name>");
  process.exit(1);
}
mkdirSync("out", { recursive: true });
const out = `out/style-${name}.png`;
const propsFile = `out/style-${name}.props.json`;
writeFileSync(propsFile, JSON.stringify({ style: name }));
const r = spawnSync(
  "npx",
  ["remotion", "still", "src/index.ts", "StyleSheet", out, `--props=${propsFile}`, "--log=error", ...extra],
  { stdio: "inherit", shell: process.platform === "win32" },
);
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`Saved ${out}`);
