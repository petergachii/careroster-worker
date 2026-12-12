import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import { AppText, Button, Card, Notice, Screen } from "@/components";
import { supabase } from "@/lib/supabase";
import { env } from "@/lib/env";
import { loadSecurityStatus } from "@/features/session/access";
import { useTheme } from "@/theme";

/** Read-only security summary from the database. Passkeys are managed on the web until Phase 5. */
export default function Security() {
  const t = useTheme();
  const status = useQuery({ queryKey: ["security-status"], queryFn: () => loadSecurityStatus(supabase) });
  const s = status.data;
  return (
    <Screen edges={[]}>
      {status.isLoading ? <ActivityIndicator accessibilityLabel="Loading" /> : null}
      {status.isError ? <Notice tone="error" message="We couldn't load your security settings." /> : null}
      {s ? (
        <Card style={{ gap: t.spacing.sm }}>
          <AppText variant="bodyStrong">Passkeys: {s.passkeys}</AppText>
          <AppText variant="small" tone="muted">
            Authenticator app: {s.has_totp ? "set up" : "not set up"}
          </AppText>
          <AppText variant="small" tone="muted">
            This session: {s.session_passkey_at ? "verified with a passkey" : s.session_aal === "aal2" ? "verified with a second step" : "password only"}
          </AppText>
          {s.deadline ? (
            <AppText variant="small" tone="muted">
              Passkey required from {new Date(s.deadline).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}
            </AppText>
          ) : null}
        </Card>
      ) : null}
      <Notice message="Add or remove passkeys on the CareRoster website for now. Passkeys on the phone arrive in a later update." />
      <Button label="Open account security on the web" variant="secondary" onPress={() => void WebBrowser.openBrowserAsync(`${env.webUrl}/account/security`)} />
      {env.appEnv !== "production" ? <Button label="Passkey test (non-production)" variant="ghost" onPress={() => router.push("/dev/passkey-spike")} /> : null}
    </Screen>
  );
}
