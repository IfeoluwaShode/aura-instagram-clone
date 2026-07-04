export type ThemeColors = {
  primary: string;
  primaryDark: string;
  secondary: string;
  background: string;
  surface: string;
  surfaceLight: string;
  white: string;
  grey: string;
  greyDark: string;
  black: string;
  text: string;
  textSecondary: string;
  error: string;
  success: string;
  warning: string;
  info: string;
  border: string;
  overlay: string;
  tabBar: string;
  emptyIconBg: string;
  unreadBg: string;
};

export const lightColors: ThemeColors = {
  primary: "#4ADE80",
  primaryDark: "#22C55E",
  secondary: "#2DD4BF",
  background: "#F4F6F8",
  surface: "#FFFFFF",
  surfaceLight: "#EEF1F4",
  white: "#FFFFFF",
  grey: "#8B95A5",
  greyDark: "#5B6573",
  black: "#0F1419",
  text: "#0F1419",
  textSecondary: "#5B6573",
  error: "#FF3B30",
  success: "#34C759",
  warning: "#FF9500",
  info: "#007AFF",
  border: "#E6EAF0",
  overlay: "rgba(15, 20, 25, 0.45)",
  tabBar: "#FFFFFF",
  emptyIconBg: "#E8F9EF",
  unreadBg: "#F3FBF6",
};

export const darkColors: ThemeColors = {
  primary: "#4ADE80",
  primaryDark: "#4ADE80",
  secondary: "#2DD4BF",
  background: "#0B0F14",
  surface: "#151A21",
  surfaceLight: "#1E2530",
  white: "#FFFFFF",
  grey: "#8B95A5",
  greyDark: "#A8B0BC",
  black: "#0F1419",
  text: "#F4F6F8",
  textSecondary: "#A8B0BC",
  error: "#FF6B6B",
  success: "#34C759",
  warning: "#FFB020",
  info: "#5AC8FA",
  border: "#2A3340",
  overlay: "rgba(0, 0, 0, 0.55)",
  tabBar: "#151A21",
  emptyIconBg: "#1A2E24",
  unreadBg: "#14241C",
};

/** @deprecated Prefer useTheme().colors — kept for auth screens that stay dark. */
export const COLORS = lightColors;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
} as const;

export type ThemeMode = "light" | "dark";
