/** Font loading, frame dimensions and safe areas. Per-domain colors and fonts live in src/styles/. */
import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import { STYLES } from "./styles";

/**
 * Fonts bundled in public/fonts (OFL license) so rendering needs no network.
 * Be Vietnam Pro: designed for Vietnamese. JetBrains Mono: for numbers and technical labels.
 */
const SANS = "Be Vietnam Pro";
const MONO = "JetBrains Mono";
// The family names above must match the font stacks in src/styles/fonts.ts.

for (const [weight, file] of [
  ["500", "BeVietnamPro-Medium.ttf"],
  ["700", "BeVietnamPro-Bold.ttf"],
  ["800", "BeVietnamPro-ExtraBold.ttf"],
] as const) {
  loadFont({ family: SANS, url: staticFile(`fonts/${file}`), weight, format: "truetype" });
}
loadFont({ family: MONO, url: staticFile("fonts/JetBrainsMono.ttf"), weight: "100 800", format: "truetype" });

export { CONTENT, SAFE, STAGE, SUBTITLE_BAND, VIDEO } from "./layout";

/**
 * Colors and fonts of the default "tech" preset. Scenes read the episode's preset through useStyle()
 * (see src/styles/); these exports are for the channel branding stills in src/brand/.
 */
export const COLORS = STYLES.tech.colors;
export const FONTS = { sans: STYLES.tech.fonts.sans, mono: STYLES.tech.fonts.label } as const;
