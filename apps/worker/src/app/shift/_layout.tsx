import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function ShiftLayout() {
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
      <Stack.Screen name="[id]" options={{ title: "Shift" }} />
    </Stack>
  );
}
