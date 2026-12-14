import { useEffect, useState } from "react";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, useFonts } from "@expo-google-fonts/geist";
import { ThemeProvider, useThemeController } from "@/theme";
import { SessionProvider, useSession } from "@/features/session/SessionProvider";
import { createQueryClient } from "@/lib/query-client";
import { initSentry, Sentry } from "@/lib/sentry";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { pendingInvite } from "@/lib/pending-invite";

void SplashScreen.preventAutoHideAsync().catch(() => undefined);
const sentryOn = initSentry();

export function ErrorBoundary(props: { error: Error; retry: () => Promise<void> }) {
  return <AppErrorBoundary {...props} />;
}

function RootNavigator() {
  const { state } = useSession();
  const { theme, ready } = useThemeController();
  const loading = state.status === "loading" || !ready;

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync().catch(() => undefined);
  }, [loading]);

  // Back to an invitation opened before signing in.
  useEffect(() => {
    if (state.status !== "ready" && state.status !== "noAccess") return;
    const token = pendingInvite.take();
    if (token) router.push({ pathname: "/invite/[token]", params: { token } });
  }, [state.status]);
  if (loading) return null;

  const signedIn = state.status !== "signedOut";
  return (
    <>
      <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.background } }}>
        <Stack.Protected guard={state.status === "signedOut"}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={state.status === "verify"}>
          <Stack.Screen name="verify" />
        </Stack.Protected>
        <Stack.Protected guard={state.status === "passkeySetup" || state.status === "noAccess" || state.status === "error"}>
          <Stack.Screen name="blocked" />
        </Stack.Protected>
        <Stack.Protected guard={state.status === "ready"}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="shift" />
          <Stack.Screen name="participant" />
          <Stack.Screen name="dev" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="reset-password" />
        </Stack.Protected>
        {/* Link landings are reachable in every state. */}
        <Stack.Screen name="auth/confirm" />
        <Stack.Screen name="invite/[token]" />
      </Stack>
    </>
  );
}

function RootLayout() {
  const [queryClient] = useState(createQueryClient);
  const [fontsLoaded, fontError] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold });
  if (!fontsLoaded && !fontError) return null; // system font is used if Geist fails to load
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <RootNavigator />
          </SessionProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default sentryOn ? Sentry.wrap(RootLayout) : RootLayout;
