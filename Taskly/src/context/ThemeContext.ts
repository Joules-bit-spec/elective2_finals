import { createContext, useContext } from "react";
import { LIGHT_THEME, ThemeColors } from "../constants/theme";

const ThemeContext = createContext<ThemeColors>(LIGHT_THEME);

export const ThemeProvider = ThemeContext.Provider;

export function useTheme(): ThemeColors {
  return useContext(ThemeContext);
}
