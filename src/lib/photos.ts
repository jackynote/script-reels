import type { BackgroundSpec, EpisodeScript, PhotoCredit, PhotoSpec, Scene } from "../types";

/** Subfolder holding photos in each episode: public/episodes/<episode>/photos/. */
export const PHOTO_DIR = "photos";
export const PHOTO_EXTS = [".jpg", ".jpeg", ".png", ".webp"] as const;
/** Behind text (diagram, hook, lesson): dark enough for the boxes and labels to read. */
export const PHOTO_DIM = 0.5;
/** In a "photo" scene the picture is the content: barely darkened. */
export const PHOTO_SCENE_DIM = 0.15;

const srcOf = (spec: PhotoSpec) => (typeof spec === "string" ? spec : spec?.src);
const clean = (src: string) => src.replace(/^\.?\/+/, "");

/** Path under public/ of a photo. */
export const photoPath = (episode: string, src: string) => `episodes/${episode}/${PHOTO_DIR}/${clean(src)}`;

/**
 * Every photo file a scene shows: its background photo, box and stop thumbnails, gallery prints.
 * Used for on-screen credits, the download check before rendering, and npm run check.
 */
export const scenePhotos = (scene: Scene): string[] => {
  const out: string[] = [];
  if (scene.photo && !scene.broll) out.push(srcOf(scene.photo));
  if (scene.type === "diagram") for (const b of scene.visual.boxes ?? []) if (typeof b === "object" && b.photo) out.push(b.photo);
  if (scene.type === "route") for (const st of scene.visual.stops ?? []) if (st.photo) out.push(st.photo);
  if (scene.type === "gallery") for (const it of scene.visual.items ?? []) if (it.photo) out.push(it.photo);
  return [...new Set(out.filter((x): x is string => typeof x === "string" && !!x.trim()).map(clean))];
};

/**
 * One-line on-screen attribution for the photos of a scene, e.g. "Photo: Jane Doe · CC BY 4.0"
 * or "Photos: Jane Doe · CC BY 4.0 / Ann Lee · CC0". Photos without an entry in `photos` are skipped.
 */
export const creditLine = (files: string[], credits?: Record<string, PhotoCredit>) => {
  const parts = [...new Set(files.map((f) => credits?.[f]).filter((c): c is PhotoCredit => !!c).map((c) => `${c.author} · ${c.license}`))];
  if (!parts.length) return undefined;
  return `${parts.length > 1 ? "Photos" : "Photo"}: ${parts.join(" / ")}`;
};

/** Turn a scene's photo into an image background (same mechanism as background.video). */
export const photoToBackground = (episode: string, spec: PhotoSpec, scene: Scene): BackgroundSpec => {
  const o = typeof spec === "string" ? { src: spec } : spec;
  return {
    image: photoPath(episode, o.src),
    dim: o.dim ?? (scene.type === "photo" ? PHOTO_SCENE_DIM : PHOTO_DIM),
    blur: o.blur ?? 0,
    zoom: o.zoom ?? "in",
    focus: o.focus ?? 0.5,
  };
};

/** Assign image backgrounds to scenes with `photo` (b-roll keeps priority). Other scenes are left unchanged. */
export const applyPhotos = (script: EpisodeScript, episode: string): EpisodeScript => ({
  ...script,
  scenes: script.scenes.map((s) =>
    s.photo && !s.broll ? { ...s, background: photoToBackground(episode, s.photo, s) } : s,
  ),
});

/** Declaration errors (does not check whether the file exists). Empty = valid. */
export const photoProblems = (spec: unknown): string[] => {
  if (typeof spec !== "string" && (typeof spec !== "object" || spec === null || Array.isArray(spec))) {
    return [`photo must be a file name ("old-town.jpg") or an object { "src": "old-town.jpg" }.`];
  }
  const src = srcOf(spec as PhotoSpec);
  if (typeof src !== "string" || !src.trim()) return [`photo is missing a file name (src).`];
  const out: string[] = [];
  if (src.split(/[\\/]/).includes("..") || /^([a-z]+:|\/)/i.test(src)) {
    out.push(`photo "${src}" must be a file name inside the episode's ${PHOTO_DIR}/ folder, without ".." or an absolute path.`);
  }
  const ext = src.slice(src.lastIndexOf(".")).toLowerCase();
  if (!(PHOTO_EXTS as readonly string[]).includes(ext)) out.push(`photo "${src}" has an unsupported format, only ${PHOTO_EXTS.join(", ")} are accepted.`);
  if (typeof spec === "object") {
    const o = spec as Record<string, unknown>;
    if (o.dim !== undefined && !(typeof o.dim === "number" && o.dim >= 0 && o.dim <= 1)) out.push(`photo.dim must be from 0 to 1.`);
    if (o.blur !== undefined && !(typeof o.blur === "number" && o.blur >= 0)) out.push(`photo.blur must be a number of px >= 0.`);
    if (o.focus !== undefined && !(typeof o.focus === "number" && o.focus >= 0 && o.focus <= 1)) out.push(`photo.focus must be from 0 (left) to 1 (right).`);
    if (o.zoom !== undefined && !["in", "out", "none"].includes(o.zoom as string)) out.push(`photo.zoom must be "in", "out" or "none".`);
  }
  return out;
};
