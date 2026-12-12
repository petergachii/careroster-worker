import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function SettingsLayout() {
  const t = useTheme();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.colors.surface },
        headerTintColor: t.colors.primary,
        headerTitleStyle: { fontFamily: t.typography.heading.fontFamily, color: t.colors.text },
        contentStyle: { backgroundColor: t.colors.background },
      }}
    >
      <Stack.Screen name="index" options={{ title: "Settings" }} />
      <Stack.Screen name="appearance" options={{ title: "Appearance" }} />
      <Stack.Screen name="security" options={{ title: "Security" }} />
      <Stack.Screen name="organisation" options={{ title: "Organisation" }} />
    </Stack>
  );
}
