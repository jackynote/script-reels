/**
 * Create a visual style preset for a new domain, from an existing one:
 *   npm run new:style -- <name> [--from travel] [--accent "#RRGGBB"] [--labels "HOOK,CONTEXT,EVENTS,ROOT,LESSON"] [--default]
 *
 * Writes src/styles/<name>.ts and registers it in src/styles/index.ts. Then tune the file while watching
 * the "StyleSheet" composition in Remotion Studio (npm run dev). See docs/CUSTOMIZE.md.
 *   --from     preset to copy (default "travel": no terminal look, a neutral start for most domains)
 *   --accent   main accent color; also derives accentSoft (and highlight, if it followed the accent)
 *   --labels   the 5 section labels, comma-separated, in order hook,context,events,rootcause,lesson
 *   --default  also make it the channel default (SERIES.defaultStyle in src/series.ts)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { styleProblems } from "../src/styles/check.ts";
import { STYLES } from "../src/styles/index.ts";

const args = process.argv.slice(2);
const name = args[0];
const opt = (flag: string) => {
  const i = args.indexOf(flag);
  return i > 0 ? args[i + 1] : undefined;
};
const fail = (msg: string) => {
  console.error(msg);
  process.exit(1);
};

if (!name || name.startsWith("--"))
  fail('Usage: npm run new:style -- <name> [--from travel] [--accent "#RRGGBB"] [--labels "A,B,C,D,E"] [--default]');
if (!/^[a-z][a-z0-9-]*$/.test(name)) fail(`Style name "${name}": use lowercase letters, digits and dashes, starting with a letter (e.g. food, personal-finance).`);
if (Object.hasOwn(STYLES, name)) fail(`Style "${name}" already exists. Edit src/styles/${name}.ts instead.`);

const from = opt("--from") ?? "travel";
const dir = join(process.cwd(), "src", "styles");
const srcFile = join(dir, `${from}.ts`);
if (!Object.hasOwn(STYLES, from) || !existsSync(srcFile))
  fail(`--from "${from}" is not a style file in src/styles/. Available: ${Object.keys(STYLES).join(", ")}.`);
const outFile = join(dir, `${name}.ts`);
if (existsSync(outFile)) fail(`${outFile} already exists.`);

const ident = name.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const fromIdent = from.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
let text = readFileSync(srcFile, "utf8");
text = text.replace(`export const ${fromIdent}: StylePreset`, `export const ${ident}: StylePreset`);
text = text.replace(/^\/\*\*.*\*\/\nexport const/m, `/** ${name}: describe the look here. Created from "${from}" by npm run new:style. */\nexport const`);

const accent = opt("--accent");
if (accent) {
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) fail(`--accent "${accent}" must be a #RRGGBB hex color.`);
  const old = text.match(/accent: "(#[0-9a-fA-F]{6})"/)?.[1];
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(accent.slice(i, i + 2), 16));
  text = text.replace(/accent: "#[0-9a-fA-F]{6}"/, `accent: "${accent.toUpperCase()}"`);
  text = text.replace(/accentSoft: "[^"]*"/, `accentSoft: "rgba(${r}, ${g}, ${b}, 0.16)"`);
  if (old) text = text.replace(new RegExp(`highlight: "${old}"`, "i"), `highlight: "${accent.toUpperCase()}"`);
}

const labels = opt("--labels");
if (labels) {
  const parts = labels.split(",").map((s) => s.trim());
  if (parts.length !== 5 || parts.some((p) => !p)) fail(`--labels needs exactly 5 labels, comma-separated: hook,context,events,rootcause,lesson.`);
  const keys = ["hook", "context", "events", "rootcause", "lesson"];
  keys.forEach((k, i) => {
    text = text.replace(new RegExp(`(\\n\\s+${k}: )"[^"]*"`), `$1${JSON.stringify(parts[i])}`);
  });
}
writeFileSync(outFile, text);

// Register in src/styles/index.ts at the marker lines.
const indexFile = join(dir, "index.ts");
let index = readFileSync(indexFile, "utf8");
const importMarker = "// new:style imports (keep this line)";
const entryMarker = "  // new:style entries (keep this line)";
if (!index.includes(importMarker) || !index.includes(entryMarker))
  fail(`Could not find the "new:style" marker lines in src/styles/index.ts. Register the style by hand: import { ${ident} } from "./${name}"; and add it to STYLES.`);
const key = ident === name ? name : `"${name}": ${ident}`;
index = index.replace(importMarker, `import { ${ident} } from "./${name}";\n${importMarker}`);
index = index.replace(entryMarker, `  ${key},\n${entryMarker}`);
writeFileSync(indexFile, index);

if (args.includes("--default")) {
  const seriesFile = join(process.cwd(), "src", "series.ts");
  const series = readFileSync(seriesFile, "utf8");
  const next = series.replace(/defaultStyle: "[^"]*"/, `defaultStyle: "${name}"`);
  if (next === series) console.warn(`Could not set defaultStyle in src/series.ts; set it by hand to "${name}".`);
  else writeFileSync(seriesFile, next);
}

console.log(`Created src/styles/${name}.ts (copied from "${from}") and registered it in src/styles/index.ts.`);
if (args.includes("--default")) console.log(`It is now the channel default (src/series.ts).`);
const created = await import(pathToFileURL(outFile).href);
const problems = styleProblems(created[ident]);
if (problems.length) console.warn(`\nReadability warnings (npm test will fail until fixed):\n${problems.map((p) => `  ! ${p}`).join("\n")}`);
console.log(`
Next:
  1. npm run dev, open the "StyleSheet" composition and set its "style" prop to "${name}".
  2. Edit src/styles/${name}.ts: colors, fonts, terminal, radius, background, sectionLabels. The sheet updates live.
  3. Use it in an episode: "style": "${name}" in script.json, or npm run new:episode -- <slug> --style ${name}
  Export the sheet as an image: npm run style:sheet -- ${name}`);
