import { Pressable, Text } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { darkPalette, lightPalette, statusPalette } from "@/theme/palette";
import { contrastRatio, oklchToHex } from "@/theme/contrast";
import { colors, resolveScheme } from "@/theme/tokens";
import { ThemeProvider, THEME_PREFERENCE_KEY, useThemeController } from "@/theme";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const kv = require("expo-sqlite/kv-store") as { __store: Map<string, string> };
let mockSystemScheme: "light" | "dark" | null = "light";
jest.mock("react-native/Libraries/Utilities/useColorScheme", () => ({ __esModule: true, default: () => mockSystemScheme }));

describe("palette", () => {
  it.each(Object.entries({ ...lightPalette, ...statusPalette }))("light %s hex matches its OKLCH source from the web app", (_k, sw) => {
    expect(oklchToHex(...sw.oklch)).toBe(sw.hex);
  });
  it.each(Object.entries(darkPalette))("dark %s hex matches its OKLCH value", (_k, sw) => {
    expect(oklchToHex(...sw.oklch)).toBe(sw.hex);
  });
  it("keeps the web app's teal primary", () => {
    expect(colors.light.primary).toBe("#00696E");
  });
});

describe("contrast (WCAG 2.2 AA, 4.5:1 for text)", () => {
  for (const scheme of ["light", "dark"] as const) {
    const c = colors[scheme];
    it.each([
      ["text on background", c.text, c.background],
      ["text on surface", c.text, c.surface],
      ["muted text on background", c.textMuted, c.background],
      ["muted text on surface", c.textMuted, c.surface],
      ["muted text on muted surface", c.textMuted, c.surfaceMuted],
      ["on-primary on primary", c.onPrimary, c.primary],
      ["primary text on background", c.primary, c.background],
      ["danger text on background", c.danger, c.background],
      ["on-secondary on secondary", c.onSecondary, c.secondary],
      ["on-accent on accent", c.onAccent, c.accent],
      ["on-warning on warning", c.onWarning, c.warning],
      ["band text on band", c.onBand, c.band],
    ])(`${scheme}: %s`, (_n, fg, bg) => {
      expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
  it.each(Object.entries(statusPalette))("white on %s status", (_k, sw) => {
    expect(contrastRatio("#FFFFFF", sw.hex)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("resolveScheme", () => {
  it("follows the phone only for System default", () => {
    expect(resolveScheme("system", "dark")).toBe("dark");
    expect(resolveScheme("system", null)).toBe("light");
    expect(resolveScheme("light", "dark")).toBe("light");
    expect(resolveScheme("dark", "light")).toBe("dark");
  });
});

function Probe() {
  const { theme, preference, setPreference, ready } = useThemeController();
  return (
    <>
      <Text testID="state">{`${ready ? "ready" : "loading"}:${preference}:${theme.scheme}:${theme.colors.background}`}</Text>
      <Pressable testID="dark" onPress={() => setPreference("dark")} />
      <Pressable testID="light" onPress={() => setPreference("light")} />
      <Pressable testID="system" onPress={() => setPreference("system")} />
    </>
  );
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    kv.__store.clear();
    mockSystemScheme = "light";
  });

  it("defaults to System default and follows the phone", async () => {
    mockSystemScheme = "dark";
    await render(<ThemeProvider><Probe /></ThemeProvider>);
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent(`ready:system:dark:${colors.dark.background}`));
  });

  it("switches theme and saves the choice", async () => {
    await render(<ThemeProvider><Probe /></ThemeProvider>);
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent(/^ready:system:light/));
    await fireEvent.press(screen.getByTestId("dark"));
    expect(screen.getByTestId("state")).toHaveTextContent(`ready:dark:dark:${colors.dark.background}`);
    await waitFor(() => expect(kv.__store.get(`pref.${THEME_PREFERENCE_KEY}`)).toBe("dark"));
    await fireEvent.press(screen.getByTestId("light"));
    expect(screen.getByTestId("state")).toHaveTextContent(`ready:light:light:${colors.light.background}`);
  });

  it("restores the saved choice after a restart, ignoring the phone's setting", async () => {
    kv.__store.set(`pref.${THEME_PREFERENCE_KEY}`, "dark");
    mockSystemScheme = "light";
    await render(<ThemeProvider><Probe /></ThemeProvider>);
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent(/^ready:dark:dark/));
  });

  it("ignores a corrupted saved value", async () => {
    kv.__store.set(`pref.${THEME_PREFERENCE_KEY}`, "purple");
    await render(<ThemeProvider><Probe /></ThemeProvider>);
    await waitFor(() => expect(screen.getByTestId("state")).toHaveTextContent(/^ready:system:light/));
    await act(async () => undefined);
  });
});
