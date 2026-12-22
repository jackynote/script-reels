import { createContext, useContext } from "react";
import { resolveStyle, type StylePreset } from "../styles";

const StyleContext = createContext<StylePreset>(resolveStyle(undefined));

/** Provides the episode's style preset to every scene and component below it. */
export const StyleProvider = StyleContext.Provider;

/** The current episode's style preset (palette, fonts, label look). */
export const useStyle = () => useContext(StyleContext);
