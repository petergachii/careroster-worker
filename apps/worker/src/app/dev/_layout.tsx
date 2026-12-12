import { Redirect, Stack } from "expo-router";
import { env } from "@/lib/env";
import { useTheme } from "@/theme";

/** Developer tools exist only in development and staging builds. */
export default function DevLayout() {
  const t = useTheme();
  if (env.appEnv === "production") return <Redirect href="/" />;
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.colors.surface },
        headerTintColor: t.colors.primary,
        headerTitleStyle: { color: t.colors.text },
        contentStyle: { backgroundColor: t.colors.background },
      }}
    >
      <Stack.Screen name="passkey-spike" options={{ title: "Passkey test" }} />
    </Stack>
  );
}
