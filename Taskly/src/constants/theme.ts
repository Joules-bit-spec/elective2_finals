import type { ThemeMode } from "../types/task";

export interface ThemeColors {
  background: string;
  white: string;
  text: string;
  muted: string;
  border: string;
  green: string;
  dark: string;
  red: string;
  yellow: string;
  lightGreen: string;
}

export const LIGHT_THEME: ThemeColors = {
  background: "#F5F3EE",
  white: "#FFFFFF",
  text: "#292A25",
  muted: "#8B887E",
  border: "#ECEAE4",
  green: "#657A61",
  dark: "#34372F",
  red: "#C56C62",
  yellow: "#C29A53",
  lightGreen: "#E9E6DD",
};

export const DARK_THEME: ThemeColors = {
  background: "#171916",
  white: "#242822",
  text: "#F1F1E9",
  muted: "#AAAFA2",
  border: "#373C34",
  green: "#A4BF9D",
  dark: "#D7E0D0",
  red: "#F29B8F",
  yellow: "#E4C27D",
  lightGreen: "#343B31",
};

export function getTheme(mode: ThemeMode): ThemeColors {
  return mode === "dark" ? DARK_THEME : LIGHT_THEME;
}
