import { useState } from "react";
import { Link } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signInSchema, type SignInInput } from "@careroster/contracts";
import { AppText, Button, Notice, Screen, TextField } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { signInErrorMessage } from "@/lib/auth-errors";
import { log } from "@/lib/logger";
import { useSession } from "@/features/session/SessionProvider";
import { useTheme } from "@/theme";

export default function SignIn() {
  const t = useTheme();
  const { state } = useSession();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword(values);
    if (err) {
      log.info("auth.sign_in_failed", { code: err.code });
      setError(signInErrorMessage(err));
    }
    // On success the session provider moves to verification or the app.
  });

  const expired = state.status === "signedOut" && state.reason === "expired";
  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title="Sign in" subtitle="Use the email and password you set up from your invitation." />
      {expired ? <Notice title="You've been signed out" message="Your session ended. Sign in again to continue." /> : null}
      {error ? <Notice tone="error" message={error} /> : null}
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="Email"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="username"
            returnKeyType="next"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            label="Password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void onSubmit()}
          />
        )}
      />
      <Button label="Sign in" loading={formState.isSubmitting} onPress={() => void onSubmit()} />
      <Link href="/forgot-password" style={{ alignSelf: "center", padding: t.spacing.md }} accessibilityRole="link">
        <AppText tone="primary" variant="label">
          Forgot your password?
        </AppText>
      </Link>
      <AppText variant="small" tone="muted" style={{ textAlign: "center" }}>
        New to CareRoster? Your organisation sends you an invitation by email.
      </AppText>
    </Screen>
  );
}
