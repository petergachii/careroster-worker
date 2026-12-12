import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import * as SystemUI from "expo-system-ui";
import { preferences } from "@/lib/preferences";
import { buildTheme, resolveScheme, THEME_PREFERENCES, type Theme, type ThemePreference } from "./tokens";

export const THEME_PREFERENCE_KEY = "theme";

type ThemeContextValue = {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  /** True once the saved choice has been read, so the first frame isn't the wrong theme. */
  ready: boolean;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isPreference(v: string | null): v is ThemePreference {
  return v !== null && (THEME_PREFERENCES as readonly string[]).includes(v);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPref] = useState<ThemePreference>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void preferences.get(THEME_PREFERENCE_KEY).then((saved) => {
      if (!alive) return;
      if (isPreference(saved)) setPref(saved);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const theme = useMemo(() => buildTheme(resolveScheme(preference, system)), [preference, system]);

  useEffect(() => {
    // Root view colour behind screens (visible during transitions and keyboard).
    void SystemUI.setBackgroundColorAsync(theme.colors.background).catch(() => undefined);
  }, [theme.colors.background]);

  const setPreference = useCallback((p: ThemePreference) => {
    setPref(p);
    void preferences.set(THEME_PREFERENCE_KEY, p);
  }, []);

  const value = useMemo(() => ({ theme, preference, setPreference, ready }), [theme, preference, setPreference, ready]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeController(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useThemeController must be used inside ThemeProvider");
  return ctx;
}

export function useTheme(): Theme {
  return useThemeController().theme;
}
