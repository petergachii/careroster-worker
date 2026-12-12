import { useCallback, useEffect, useState } from "react";
import { Platform, Share } from "react-native";
import { Passkey } from "react-native-passkey";
import Constants from "expo-constants";
import { AppText, Button, Card, Notice, Screen } from "@/components";
import { supabase } from "@/lib/supabase";
import { env } from "@/lib/env";
import { loadSecurityStatus } from "@/features/session/access";
import { registerNativePasskey, verifyWithNativePasskey } from "@/features/passkey/native-passkey";
import { hasPasskeyAssurance, sessionEvidence, type SessionEvidence } from "@/features/passkey/claims";
import { useTheme } from "@/theme";

type Step = { at: string; name: string; result: string };

/**
 * Passkey spike evidence screen (development and staging builds only).
 * Each step's outcome is what Supabase and the database report, never a
 * local flag. Results can be shared as text for the Phase 1 report.
 */
export default function PasskeySpike() {
  const t = useTheme();
  const [evidence, setEvidence] = useState<SessionEvidence | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [busy, setBusy] = useState(false);

  const record = (name: string, result: string) => setSteps((s) => [...s, { at: new Date().toISOString(), name, result }]);

  const inspect = useCallback(async (label = "Inspect session") => {
    const { data } = await supabase.auth.refreshSession();
    const e = sessionEvidence(data.session?.access_token);
    setEvidence(e);
    let db = "my_security_status failed";
    try {
      const s = await loadSecurityStatus(supabase);
      db = s ? `session_aal=${s.session_aal} session_passkey_at=${s.session_passkey_at ?? "null"} passkeys=${s.passkeys} step_up_required=${s.step_up_required}` : "unreadable";
    } catch (err) {
      db = `error ${(err as { code?: string }).code ?? ""}`;
    }
    const read = await supabase.from("user_profiles").select("id", { count: "exact", head: true });
    record(label, `aal=${e.aal} amr=[${e.amr.map((a) => a.method).join(",")}] pass=${hasPasskeyAssurance(e)} | db: ${db} | table read: ${read.error ? `refused ${read.error.code}` : "ok"}`);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => void inspect("Start"), 0);
    return () => clearTimeout(id);
  }, [inspect]);

  const run = async (name: string, fn: () => Promise<{ ok: boolean; message?: string; code?: string }>) => {
    setBusy(true);
    const r = await fn();
    record(name, r.ok ? "ok" : `failed: ${r.code ?? ""} ${r.message ?? ""}`);
    await inspect(`${name}: after`);
    setBusy(false);
  };

  const report = () =>
    [
      `CareRoster passkey spike · ${env.appEnv} · ${Platform.OS} ${String(Platform.Version)} · app ${Constants.expoConfig?.version ?? "?"}`,
      `RP ID: ${env.passkeyRpId ?? "not set"} · native passkeys supported: ${Passkey.isSupported()}`,
      ...steps.map((s) => `${s.at} ${s.name}: ${s.result}`),
    ].join("\n");

  return (
    <Screen edges={[]}>
      {!env.passkeyRpId ? <Notice tone="error" message="No passkey domain is set for this build (EXPO_PUBLIC_PASSKEY_RP_ID). The test can't run until the domain is chosen." /> : null}
      <Card style={{ gap: t.spacing.xs }}>
        <AppText variant="bodyStrong">Current session</AppText>
        <AppText variant="small">aal: {evidence?.aal ?? "—"}</AppText>
        <AppText variant="small">methods: {evidence?.amr.map((a) => `${a.method}@${a.timestamp}`).join(", ") || "—"}</AppText>
        <AppText variant="small" tone={evidence && hasPasskeyAssurance(evidence) ? "success" : "muted"}>
          Passkey assurance the database accepts: {evidence && hasPasskeyAssurance(evidence) ? "yes" : "no"}
        </AppText>
      </Card>
      <Button label="1. Register a passkey on this phone" disabled={busy || !env.passkeyRpId} onPress={() => void run("Register", () => registerNativePasskey(supabase, `${Platform.OS} test device`))} />
      <Button label="2. Verify with the passkey" disabled={busy || !env.passkeyRpId} onPress={() => void run("Verify", () => verifyWithNativePasskey(supabase))} />
      <Button label="3. Inspect session again" variant="secondary" disabled={busy} onPress={() => void inspect()} />
      <Button label="Share results" variant="ghost" onPress={() => void Share.share({ message: report() })} />
      <Card style={{ gap: t.spacing.xs }}>
        <AppText variant="bodyStrong">Log</AppText>
        {steps.map((s) => (
          <AppText key={s.at + s.name} variant="caption" selectable>
            {s.name}: {s.result}
          </AppText>
        ))}
      </Card>
    </Screen>
  );
}
