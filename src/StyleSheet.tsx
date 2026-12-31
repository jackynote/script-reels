import { AbsoluteFill, Freeze } from "remotion";
import { Background } from "./components/Background";
import { SectionTag } from "./components/SectionTag";
import { StyleProvider } from "./components/StyleContext";
import { Subtitles } from "./components/Subtitles";
import { Diagram } from "./scenes/Diagram";
import { Hook } from "./scenes/Hook";
import { Lesson } from "./scenes/Lesson";
import { Gallery } from "./scenes/Gallery";
import { Route } from "./scenes/Route";
import { Decor } from "./components/Decor";
import { Signature } from "./scenes/Signature";
import { Stick } from "./scenes/Stick";
import { SERIES } from "./series";
import { DEFAULT_STYLE, resolveStyle, STYLES } from "./styles";
import { VIDEO } from "./theme";
import type { Scene } from "./types";

export interface StyleSheetProps extends Record<string, unknown> {
  /** Style key from src/styles/ (e.g. "tech", "travel"). */
  style: string;
}

/** Grid of 3 × 4 frames at half size. */
const SCALE = 0.5;
const COLS = 3;
const ROWS = 4;
export const STYLE_SHEET = {
  width: VIDEO.width * SCALE * COLS + 40 * (COLS + 1),
  height: VIDEO.height * SCALE * ROWS + 40 * (ROWS + 1) + 90,
  /** Frozen frames need a composition at least this long (a 1-frame Still clamps them to 0). */
  frames: 300,
};

/** Neutral sample content: only the look is being judged, so it fits any domain. */
const SAMPLES: { scene: Scene; frame: number; caption: string }[] = [
  {
    frame: 75,
    caption: "Here is the number that hooks you",
    scene: { type: "hook", section: "hook", text: "", visual: { counter: { to: 42, suffix: "%" }, icon: "sparkles", subline: "Short subline" } },
  },
  { frame: 120, caption: "Welcome to the channel", scene: { type: "signature", text: "" } },
  {
    frame: 60,
    caption: "Three boxes and one flow",
    scene: {
      type: "diagram",
      section: "events",
      text: "",
      visual: {
        boxes: [
          { label: "First step", sub: "With a subline", icon: "rocket" },
          { label: "Second step", sub: "Another subline", icon: "camera" },
          { label: "Third step", sub: "Last one", icon: "sun" },
        ],
        timeline: { marks: ["PART 1", "PART 2", "PART 3"], active: 1 },
      },
    },
  },
  {
    frame: 60,
    caption: "This is what an error looks like",
    scene: {
      type: "diagram",
      section: "context",
      text: "",
      visual: { boxes: ["Plain box", { label: "Error box", icon: "rocket" }, "Downstream"], error: "Error box" },
    },
  },
  {
    frame: 60,
    caption: "The one thing to remember",
    scene: {
      type: "diagram",
      section: "rootcause",
      text: "",
      visual: { boxes: ["Option A", "Option B", "Option C"], highlight: "Option B", flow: false, note: "A one-line note" },
    },
  },
  {
    frame: 140,
    caption: "Which one would you pick?",
    scene: {
      type: "lesson",
      section: "lesson",
      text: "",
      visual: {
        checklist: [{ text: "First tip", icon: "check" }, { text: "Second tip", icon: "sun" }, "Third tip, no icon"],
        question: "Which one would you pick?",
      },
    },
  },
  {
    frame: 70,
    caption: "Cards with a photo or an icon",
    scene: {
      type: "diagram",
      section: "context",
      text: "",
      visual: {
        layout: "grid",
        boxes: [
          { label: "First card", sub: "With a photo", photo: "sample.jpg" },
          { label: "Second card", sub: "With an icon", icon: "camera" },
          { label: "Third card", sub: "Centered", photo: "sample.jpg" },
        ],
      },
    },
  },
  {
    frame: 130,
    caption: "A route from stop to stop",
    scene: {
      type: "route",
      section: "context",
      text: "",
      visual: {
        vehicle: "plane",
        stops: [
          { label: "Start here", sub: "Icon pin", icon: "map-pin" },
          { label: "Then here", sub: "Photo pin", photo: "sample.jpg" },
          { label: "End here", sub: "Last stop", icon: "mountain" },
        ],
      },
    },
  },
  {
    frame: 140,
    caption: "Photos dropping in",
    scene: {
      type: "gallery",
      section: "events",
      text: "",
      visual: { items: [{ photo: "a.jpg", caption: "First" }, { photo: "b.jpg", caption: "Second" }, { photo: "c.jpg", caption: "Third" }] },
    },
  },
  {
    frame: 75,
    caption: "Stick figures acting it out",
    scene: {
      type: "stick",
      section: "events",
      text: "",
      visual: {
        actors: [
          { look: "engineer", x: 270, steps: [{ at: 0, pose: "panic", face: "shocked", effect: "sweat" }] },
          { look: "colleague", x: 690, steps: [{ at: 0, pose: "point", face: "focused", facing: -1 }] },
        ],
        props: [
          { kind: "desk", x: 480, size: 440, steps: [{ at: 0, state: "error" }] },
          { kind: "bubble", x: 640, y: 560, size: 380, lines: ["What happened?"], steps: [{ at: 0.3, state: "shown" }] },
        ],
      },
    },
  },
];

/**
 * One image showing every scene type in a style, frozen mid-animation. Open it in Remotion Studio
 * (npm run dev → StyleSheet), set the "style" prop, and edit src/styles/<name>.ts: it updates live.
 * Or export it: npx remotion still StyleSheet out/style-<name>.png --props='{"style":"<name>"}'
 */
export const StyleSheet: React.FC<StyleSheetProps> = ({ style }) => {
  const preset = resolveStyle(style);
  const known = Object.hasOwn(STYLES, style);
  return (
    <StyleProvider value={preset}>
      <AbsoluteFill style={{ background: "#08090B", fontFamily: preset.fonts.sans, color: "#fff" }}>
        <div style={{ position: "absolute", left: 40, top: 26, fontSize: 40, fontWeight: 800 }}>
          style: {known ? style : `${style} (unknown, showing "${DEFAULT_STYLE}")`}
          <span style={{ marginLeft: 30, fontSize: 28, fontWeight: 500, color: "#888" }}>
            channel: {SERIES.name} · keys: {Object.keys(STYLES).join(", ")}
          </span>
        </div>
        {SAMPLES.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 40 + (i % COLS) * (VIDEO.width * SCALE + 40),
              top: 90 + 40 + Math.floor(i / COLS) * (VIDEO.height * SCALE + 40),
              width: VIDEO.width * SCALE,
              height: VIDEO.height * SCALE,
              overflow: "hidden",
              borderRadius: 16,
            }}
          >
            <div style={{ position: "relative", width: VIDEO.width, height: VIDEO.height, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>
              <Freeze frame={s.frame}>
                <Background spec={preset.background} />
                <Decor />
                <SectionTag section={s.scene.section} />
                {s.scene.type === "hook" ? <Hook scene={s.scene} /> : null}
                {s.scene.type === "signature" ? <Signature scene={s.scene} durationInFrames={150} /> : null}
                {s.scene.type === "diagram" ? <Diagram scene={s.scene} continued={false} prevActive={null} prevError={null} /> : null}
                {s.scene.type === "lesson" ? <Lesson scene={s.scene} durationInFrames={160} /> : null}
                {s.scene.type === "route" ? <Route scene={s.scene} durationInFrames={150} /> : null}
                {s.scene.type === "gallery" ? <Gallery scene={s.scene} durationInFrames={150} prevActive={null} /> : null}
                {s.scene.type === "stick" ? <Stick scene={s.scene} start={0} end={10} words={[]} /> : null}
                <Subtitles words={captionWords(s.caption, s.frame)} />
              </Freeze>
            </div>
          </div>
        ))}
      </AbsoluteFill>
    </StyleProvider>
  );
};

/** Fake word timings so the subtitle line shows, with the middle word "being spoken". */
const captionWords = (text: string, frame: number) => {
  const t = frame / VIDEO.fps;
  const words = text.split(" ");
  const mid = Math.floor(words.length / 2);
  // Words 0.3s apart, each lasting 0.2s: only the middle one is "being spoken" at time t.
  return words.map((w, i) => {
    const start = t - 0.1 + (i - mid) * 0.3;
    return { text: w, start, end: start + 0.2 };
  });
};
