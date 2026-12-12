import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { totpCodeSchema, type TotpCodeInput } from "@careroster/contracts";
import { AppText, Button, Notice, Screen, TextField } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { mfaErrorMessage } from "@/lib/auth-errors";
import { useSession } from "@/features/session/SessionProvider";
import { env } from "@/lib/env";
import { verifyWithNativePasskey } from "@/features/passkey/native-passkey";

/**
 * Second step of sign-in. Supabase raises the session to aal2 only after it
 * verifies the code or the passkey signature itself; nothing here sets a flag.
 */
export default function Verify() {
  const { state, refresh, signOut } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const hasTotp = state.status === "verify" && state.hasTotp;
  const hasPasskey = state.status === "verify" && state.hasPasskey;
  const passkeyAvailable = hasPasskey && !!env.passkeyRpId;

  const { control, handleSubmit, formState } = useForm<TotpCodeInput>({ resolver: zodResolver(totpCodeSchema), defaultValues: { code: "" } });

  const onTotp = handleSubmit(async ({ code }) => {
    setError(null);
    const { data } = await supabase.auth.mfa.listFactors();
    const factor = data?.totp?.find((f) => f.status === "verified");
    if (!factor) {
      setError("No authenticator app is set up for this account.");
      return;
    }
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    if (err) setError(mfaErrorMessage(err));
    else await refresh();
  });

  const onPasskey = async () => {
    setError(null);
    setBusy(true);
    const result = await verifyWithNativePasskey(supabase);
    setBusy(false);
    if (!result.ok) setError(result.message);
    else await refresh();
  };

  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title="Confirm it's you" subtitle="Your account uses a second step to sign in." />
      {error ? <Notice tone="error" message={error} /> : null}
      {passkeyAvailable ? <Button label="Use your passkey" loading={busy} onPress={() => void onPasskey()} /> : null}
      {hasPasskey && !passkeyAvailable ? (
        <Notice message="Passkey sign-in on the phone isn't available in this build yet. Use your authenticator app, or sign in on the CareRoster website." />
      ) : null}
      {hasTotp ? (
        <>
          <Controller
            control={control}
            name="code"
            render={({ field, fieldState }) => (
              <TextField
                label="Authenticator code"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={6}
              />
            )}
          />
          <Button label="Verify" variant={passkeyAvailable ? "secondary" : "primary"} loading={formState.isSubmitting} onPress={() => void onTotp()} />
        </>
      ) : null}
      {!hasTotp && !passkeyAvailable ? (
        <AppText tone="muted">{"This account's second step can't be completed in this build. Sign in on the CareRoster website for now."}</AppText>
      ) : null}
      <Button label="Sign out" variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
