/**
 * Photos for an episode (public/episodes/<slug>/photos/, gitignored):
 *
 *   npm run photos -- <slug>
 *     Downloads every photo listed in script.json's "photos" that isn't on disk yet,
 *     then prints the credits to paste into the video description.
 *
 *   npm run photos -- <slug> --add <Wikimedia Commons file> [--as <file-name.jpg>]
 *     Looks the file up on Wikimedia Commons (a "File:..." title or its commons.wikimedia.org URL),
 *     checks that its license allows reuse (CC0, public domain, CC BY, CC BY-SA), and adds an entry
 *     to "photos" with the download URL, author, license and source page. Then use it in a scene:
 *     "photo": "<file-name.jpg>".
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { PHOTO_DIR } from "../src/lib/photos.ts";
import type { EpisodeScript, PhotoCredit } from "../src/types.ts";
import { episodeDir } from "./lib.ts";

/** Wikimedia asks automated clients to identify themselves; no personal details here. */
const UA = "reels-template-photos/1.0 (open-source video template; npm run photos)";
/** Wide enough for a 1920 px tall frame cropped from a landscape photo. A standard Wikimedia thumbnail step. */
const WIDTH = 3840;
const REUSABLE = /^(CC0|Public domain|PD|CC BY(-SA)? \d(\.\d)?)/i;

const args = process.argv.slice(2);
const slug = args[0];
const opt = (flag: string) => {
  const i = args.indexOf(flag);
  return i > 0 ? args[i + 1] : undefined;
};
const fail = (msg: string): never => {
  console.error(msg);
  process.exit(1);
};
if (!slug || slug.startsWith("--")) fail("Usage: npm run photos -- <slug> [--add <Commons file> [--as name.jpg]]");

const scriptFile = join(episodeDir(slug), "script.json");
if (!existsSync(scriptFile)) fail(`Not found: public/episodes/${slug}/script.json`);
const raw = readFileSync(scriptFile, "utf8");
const script = JSON.parse(raw) as EpisodeScript;
const dir = join(episodeDir(slug), PHOTO_DIR);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** GET with retries; backs off on 429 (rate limit) and 5xx. */
const get = async (url: string): Promise<Response> => {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      const wait = Number(res.headers.get("retry-after")) * 1000 || 15000 * (attempt + 1);
      console.log(`  ${res.status} from ${new URL(url).host}, waiting ${Math.round(wait / 1000)}s...`);
      await sleep(wait);
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}`);
  }
};

const strip = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const add = async (ref: string) => {
  const m = ref.match(/(File:[^?#]+)/i);
  if (!m) fail(`--add expects a Commons file: "File:Name.jpg" or https://commons.wikimedia.org/wiki/File:Name.jpg`);
  const title = decodeURIComponent(m![1]).replace(/_/g, " ");
  const api =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      format: "json",
      titles: title,
      prop: "imageinfo",
      iiprop: "url|size|extmetadata",
      iiurlwidth: String(WIDTH),
    });
  const data = (await (await get(api)).json()) as any;
  const page = Object.values(data?.query?.pages ?? {})[0] as any;
  const ii = page?.imageinfo?.[0];
  if (!ii) fail(`"${title}" was not found on Wikimedia Commons.`);
  const meta = ii.extmetadata ?? {};
  const license = strip(meta.LicenseShortName?.value ?? "");
  if (!REUSABLE.test(license)) fail(`"${title}" is licensed "${license || "unknown"}", which this tool doesn't accept. Pick a CC0, public domain, CC BY or CC BY-SA photo.`);
  const author = strip(meta.Artist?.value ?? "") || "Unknown author";
  // Use the 3840 px thumbnail when the original is wider; otherwise the original file.
  const picked = new URL(ii.width > WIDTH && ii.thumburl ? ii.thumburl : ii.url);
  for (const k of [...picked.searchParams.keys()]) if (k.startsWith("utm_")) picked.searchParams.delete(k);
  const url = picked.toString();
  const ext = (url.match(/\.(jpe?g|png|webp)$/i)?.[0] ?? ".jpg").toLowerCase().replace(".jpeg", ".jpg");
  const name =
    opt("--as") ??
    title
      .replace(/^File:/i, "")
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) + ext;
  const entry: PhotoCredit = { url, author, license, source: ii.descriptionurl };
  script.photos = { ...(script.photos ?? {}), [name]: entry };
  writeFileSync(scriptFile, JSON.stringify(script, null, 2) + "\n");
  console.log(`Added photos."${name}": ${author} · ${license}${ii.width < 1920 ? `  (only ${ii.width}px wide, may look soft)` : ""}`);
  console.log(`Use it in a scene with "photo": "${name}", then run: npm run photos -- ${slug}`);
  console.log(`Note: script.json was rewritten with 2-space indentation.`);
};

const download = async () => {
  const entries = Object.entries(script.photos ?? {});
  if (!entries.length) fail(`script.json has no "photos". Add some with: npm run photos -- ${slug} --add "File:..."`);
  let fetched = 0;
  for (const [file, c] of entries) {
    const out = join(dir, file);
    if (existsSync(out)) continue;
    if (!c?.url) {
      console.log(`  ! ${file}: no url, put the file in public/episodes/${slug}/${PHOTO_DIR}/ by hand`);
      continue;
    }
    mkdirSync(dirname(out), { recursive: true });
    process.stdout.write(`  ${file} ... `);
    const buf = Buffer.from(await (await get(c.url)).arrayBuffer());
    writeFileSync(out, buf);
    console.log(`${(buf.length / 1e6).toFixed(1)} MB`);
    fetched++;
    await sleep(1500); // be gentle with the image server
  }
  console.log(fetched ? `Downloaded ${fetched} photo(s) to public/episodes/${slug}/${PHOTO_DIR}/.` : "All photos are already downloaded.");
  console.log(`\nCredits for the video description:\n`);
  for (const [, c] of entries) console.log(`Photo: ${c.author}, ${c.license}, ${c.source}`);
};

await (opt("--add") ? add(opt("--add")!) : download());
