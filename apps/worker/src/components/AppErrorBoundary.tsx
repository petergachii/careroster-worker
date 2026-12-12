import { useEffect, useState } from "react";
import { View } from "react-native";
import { log } from "@/lib/logger";
import { Sentry } from "@/lib/sentry";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { Button } from "./Button";

function makeReference() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

/** Shown when a screen crashes. Gives a reference, never the error's details. */
export function AppErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const t = useTheme();
  const [reference] = useState(makeReference);
  useEffect(() => {
    log.error(`screen.crashed ref=${reference}`, error);
    Sentry.captureException(error, { tags: { reference } });
  }, [error, reference]);
  return (
    <View style={{ flex: 1, justifyContent: "center", padding: t.spacing.xxl, gap: t.spacing.lg, backgroundColor: t.colors.background }}>
      <AppText variant="title">Something went wrong</AppText>
      <AppText tone="muted">Try again. If it keeps happening, tell your coordinator and quote reference {reference}.</AppText>
      <Button label="Try again" onPress={() => void retry()} />
    </View>
  );
}
