import { useState } from "react";
import { router } from "expo-router";
import * as Linking from "expo-linking";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@careroster/contracts";
import { Button, Notice, Screen, TextField } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { isNetworkError } from "@/lib/auth-errors";
import { log } from "@/lib/logger";

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setError(null);
    // The link comes back to this app; the PKCE code can only be used on this phone.
    const redirectTo = Linking.createURL("auth/confirm", { queryParams: { next: "/reset-password" } });
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (err && isNetworkError(err)) {
      setError("You're offline or CareRoster can't be reached. Check your connection and try again.");
      return;
    }
    if (err) log.info("auth.reset_request_failed", { code: err.code });
    // Same answer whether or not the account exists.
    setSent(true);
  });

  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title="Reset your password" subtitle="We'll email you a link. Open it on this phone." />
      {sent ? (
        <>
          <Notice tone="success" message="If an account exists for that email, we've sent a link to reset your password." />
          <Button label="Back to sign in" variant="secondary" onPress={() => router.replace("/sign-in")} />
        </>
      ) : (
        <>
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
              />
            )}
          />
          <Button label="Send reset link" loading={formState.isSubmitting} onPress={() => void onSubmit()} />
          <Button label="Back to sign in" variant="ghost" onPress={() => router.back()} />
        </>
      )}
    </Screen>
  );
}
