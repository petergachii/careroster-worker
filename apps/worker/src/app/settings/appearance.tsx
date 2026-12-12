import { Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import { AppText, Card, Screen } from "@/components";
import { iconStroke, MIN_TOUCH, THEME_PREFERENCES, useThemeController, type ThemePreference } from "@/theme";

const OPTIONS: Record<ThemePreference, { label: string; hint: string }> = {
  system: { label: "System default", hint: "Follows your phone's light or dark setting" },
  light: { label: "Light", hint: "Always light" },
  dark: { label: "Dark", hint: "Always dark" },
};

export default function Appearance() {
  const { theme: t, preference, setPreference } = useThemeController();
  return (
    <Screen edges={[]}>
      <Card style={{ paddingVertical: t.spacing.xs }} accessibilityRole="radiogroup" accessibilityLabel="Theme">
        {THEME_PREFERENCES.map((p) => {
          const selected = p === preference;
          return (
            <Pressable
              key={p}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={OPTIONS[p].label}
              accessibilityHint={OPTIONS[p].hint}
              onPress={() => setPreference(p)}
              testID={`theme-${p}`}
              style={{ minHeight: MIN_TOUCH, flexDirection: "row", alignItems: "center", gap: t.spacing.md, paddingVertical: t.spacing.sm }}
            >
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong">{OPTIONS[p].label}</AppText>
                <AppText variant="small" tone="muted">
                  {OPTIONS[p].hint}
                </AppText>
              </View>
              {selected ? <Check size={t.iconSize.md} color={t.colors.primary} strokeWidth={iconStroke} /> : null}
            </Pressable>
          );
        })}
      </Card>
      <AppText variant="small" tone="muted">
        Showing the {t.scheme} theme. Your choice is saved on this phone.
      </AppText>
    </Screen>
  );
}
