import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { alignmentToCaptions, type ElevenLabsAlignment } from "../src/lib/captions.ts";
import { withSignature } from "../src/series.ts";
import type { EpisodeScript } from "../src/types.ts";

export const episodeDir = (slug: string) => join(process.cwd(), "public", "episodes", slug);

export const readScript = (slug: string): EpisodeScript => {
  const p = join(episodeDir(slug), "script.json");
  if (!existsSync(p)) throw new Error(`Not found: ${p}`);
  return withSignature(JSON.parse(readFileSync(p, "utf8")) as EpisodeScript);
};

/** Already includes the auto-inserted signature scene (see src/series.ts). */
/** Scenes are joined with a single space into one continuous narration. */
export const narrationOf = (script: EpisodeScript) => script.scenes.map((s) => s.text.trim()).join(" ");

/** Accepts the full /with-timestamps response, or just the alignment object. */
export const pickAlignment = (json: any): ElevenLabsAlignment => {
  const a = json?.alignment ?? (json?.characters ? json : null);
  if (!a?.characters) {
    throw new Error("The JSON has no alignment.characters field. It must be a response from the /with-timestamps endpoint.");
  }
  return a as ElevenLabsAlignment;
};

export const writeCaptions = (slug: string, responseJson: unknown) => {
  const script = readScript(slug);
  const captions = alignmentToCaptions(
    pickAlignment(responseJson),
    script.scenes.map((s) => s.text),
  );
  const out = join(episodeDir(slug), "captions.json");
  writeFileSync(out, JSON.stringify(captions, null, 2) + "\n");
  return { out, captions };
};

export const loadDotEnv = () => {
  const p = join(process.cwd(), ".env");
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
};
