import type { TextStyle, ViewStyle } from "react-native";
import { darkPalette, lightPalette, statusPalette, type PaletteKey } from "./palette";

export type ColorScheme = "light" | "dark";
export type ThemePreference = "system" | "light" | "dark";
export const THEME_PREFERENCES: readonly ThemePreference[] = ["system", "light", "dark"];

/** Semantic colours. Components use these names, never raw hex. */
export type SemanticColors = {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  accent: string;
  onAccent: string;
  danger: string;
  success: string;
  warning: string;
  onWarning: string;
  border: string;
  inputBorder: string;
  focus: string;
  band: string;
  onBand: string;
  tabBar: string;
  tabActive: string;
  tabInactive: string;
  overlay: string;
  status: Record<keyof typeof statusPalette, string>;
  onStatus: string;
};

const hex = <T extends Record<string, { hex: string }>>(p: T) =>
  Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v.hex])) as Record<keyof T, string>;

function semantic(p: Record<PaletteKey, string>, scheme: ColorScheme): SemanticColors {
  return {
    background: p.background,
    surface: p.card,
    surfaceMuted: p.muted,
    text: p.foreground,
    textMuted: p.mutedForeground,
    primary: p.primary,
    onPrimary: p.primaryForeground,
    secondary: p.secondary,
    onSecondary: p.secondaryForeground,
    accent: p.accent,
    onAccent: p.accentForeground,
    danger: p.destructive,
    success: p.success,
    warning: p.warning,
    onWarning: p.warningForeground,
    border: p.border,
    inputBorder: p.input,
    focus: p.ring,
    band: p.band,
    onBand: p.bandForeground,
    tabBar: p.card,
    tabActive: p.primary,
    tabInactive: p.mutedForeground,
    overlay: scheme === "dark" ? "rgba(0,0,0,0.6)" : "rgba(17,28,34,0.4)",
    status: hex(statusPalette),
    onStatus: "#FFFFFF",
  };
}

export const colors: Record<ColorScheme, SemanticColors> = {
  light: semantic(hex(lightPalette), "light"),
  dark: semantic(hex(darkPalette), "dark"),
};

/** 4-point spacing scale. */
export const spacing = { none: 0, xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 40, giant: 48 } as const;

/** Radii from the web app's `--radius: 0.625rem` (10 px) and its sm/md/xl offsets. */
export const radius = { sm: 6, md: 8, lg: 10, xl: 14, full: 999 } as const;

/** Geist, as on the web app. Family names match the loaded font keys. */
export const fontFamily = {
  regular: "Geist_400Regular",
  medium: "Geist_500Medium",
  semibold: "Geist_600SemiBold",
  bold: "Geist_700Bold",
} as const;

type TypeStyle = Pick<TextStyle, "fontFamily" | "fontSize" | "lineHeight" | "letterSpacing">;
export const typography = {
  display: { fontFamily: fontFamily.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.3 },
  title: { fontFamily: fontFamily.semibold, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  heading: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fontFamily.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TypeStyle>;
export type TypographyVariant = keyof typeof typography;

/** Text grows with the phone's text-size setting up to this multiple. */
export const MAX_FONT_SCALE = 2;

/** Minimum touch target (Android's 48 dp; above Apple's 44 pt). */
export const MIN_TOUCH = 48;

export const iconSize = { sm: 16, md: 20, lg: 24, xl: 32 } as const;
/** Lucide icons, as on the web app; same stroke width. */
export const iconStroke = 2;

export type Elevation = "none" | "low" | "medium" | "high";
/** Shadows in light mode; in dark mode depth comes from a border, as shadows don't read on dark surfaces. */
export function elevation(level: Elevation, scheme: ColorScheme, c: SemanticColors): ViewStyle {
  if (level === "none") return {};
  if (scheme === "dark") return { borderWidth: 1, borderColor: c.border };
  const map = { low: [1, 2, 0.06, 1], medium: [2, 6, 0.08, 3], high: [6, 16, 0.12, 8] } as const;
  const [y, r, o, e] = map[level];
  return { shadowColor: "#111C22", shadowOffset: { width: 0, height: y }, shadowRadius: r, shadowOpacity: o, elevation: e };
}

export const motion = { fast: 120, normal: 200, slow: 320 } as const;

export type Theme = {
  scheme: ColorScheme;
  colors: SemanticColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  iconSize: typeof iconSize;
  elevation: (level: Elevation) => ViewStyle;
};

export function buildTheme(scheme: ColorScheme): Theme {
  const c = colors[scheme];
  return { scheme, colors: c, spacing, radius, typography, iconSize, elevation: (l) => elevation(l, scheme, c) };
}

/** Resolves the person's choice against the phone's current appearance. */
export function resolveScheme(preference: ThemePreference, system: ColorScheme | null | undefined): ColorScheme {
  if (preference === "light" || preference === "dark") return preference;
  return system === "dark" ? "dark" : "light";
}
