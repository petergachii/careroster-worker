/**
 * Colour palette. Light values are the web app's tokens (careroster
 * `src/app/globals.css`, version 1.2.8), converted from OKLCH to sRGB because
 * React Native needs hex. The web app has no dark theme; the dark values are
 * new, keep the same hues, and are checked for contrast in tests.
 *
 * Each entry keeps its OKLCH source so a test can prove the hex matches it.
 */
export type Swatch = { oklch: readonly [l: number, c: number, h: number]; hex: string };

const s = (l: number, c: number, h: number, hex: string): Swatch => ({ oklch: [l, c, h], hex });

export const lightPalette = {
  background: s(0.99, 0.003, 95, "#FCFCF9"),
  foreground: s(0.22, 0.02, 230, "#111C22"),
  card: s(1, 0, 0, "#FFFFFF"),
  primary: s(0.47, 0.085, 200, "#00696E"),
  primaryForeground: s(0.99, 0.005, 200, "#F8FDFD"),
  secondary: s(0.95, 0.012, 200, "#E6F1F2"),
  secondaryForeground: s(0.3, 0.04, 210, "#113339"),
  muted: s(0.96, 0.006, 95, "#F3F2ED"),
  mutedForeground: s(0.5, 0.02, 230, "#58666D"),
  accent: s(0.95, 0.015, 190, "#E4F2F1"),
  accentForeground: s(0.3, 0.05, 210, "#03343C"),
  destructive: s(0.5, 0.2, 27, "#BB0916"),
  success: s(0.52, 0.12, 155, "#187C49"),
  warning: s(0.7, 0.14, 70, "#D58D25"),
  warningForeground: s(0.3, 0.06, 70, "#412805"),
  border: s(0.91, 0.008, 95, "#E3E1DB"),
  input: s(0.88, 0.01, 95, "#D9D7D0"),
  ring: s(0.6, 0.08, 200, "#3B8F93"),
  // The web app's sidebar band: used for the mobile header band.
  band: s(0.25, 0.04, 215, "#04262E"),
  bandForeground: s(0.93, 0.015, 200, "#DDEBEC"),
} as const;

export const darkPalette = {
  background: s(0.17, 0.015, 220, "#081114"),
  foreground: s(0.95, 0.008, 200, "#E9F0F0"),
  card: s(0.21, 0.018, 220, "#0F1A1E"),
  primary: s(0.74, 0.1, 195, "#50BFBE"),
  primaryForeground: s(0.18, 0.03, 210, "#011519"),
  secondary: s(0.28, 0.03, 205, "#162D30"),
  secondaryForeground: s(0.9, 0.02, 200, "#D0E2E3"),
  muted: s(0.24, 0.015, 220, "#172124"),
  mutedForeground: s(0.74, 0.02, 220, "#9EAEB4"),
  accent: s(0.3, 0.04, 195, "#113434"),
  accentForeground: s(0.92, 0.03, 195, "#CFEBEB"),
  destructive: s(0.72, 0.16, 25, "#F97770"),
  success: s(0.75, 0.13, 155, "#62C689"),
  warning: s(0.8, 0.13, 75, "#EEB154"),
  warningForeground: s(0.3, 0.06, 70, "#412805"),
  border: s(0.32, 0.015, 220, "#2B3538"),
  input: s(0.4, 0.015, 220, "#3F4A4D"),
  ring: s(0.74, 0.1, 195, "#50BFBE"),
  band: s(0.21, 0.018, 220, "#0F1A1E"),
  bandForeground: s(0.95, 0.008, 200, "#E9F0F0"),
} as const satisfies Record<keyof typeof lightPalette, Swatch>;

/** Shift status fills from the web app; white text on each meets 4.5:1. Same in both themes. */
export const statusPalette = {
  draft: s(0.5, 0.015, 230, "#5B656A"),
  open: s(0.5, 0.11, 60, "#905211"),
  offered: s(0.48, 0.13, 290, "#5E4DA1"),
  assigned: s(0.48, 0.1, 240, "#176490"),
  accepted: s(0.47, 0.11, 155, "#106C3E"),
  declined: s(0.5, 0.17, 30, "#AF2C1F"),
  in_progress: s(0.47, 0.08, 200, "#00686C"),
  completed: s(0.42, 0.03, 230, "#3C505A"),
  cancelled: s(0.5, 0.02, 30, "#6E5F5D"),
} as const;

export type PaletteKey = keyof typeof lightPalette;
