import { useState } from "react";
import { router } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, type ResetPasswordInput } from "@careroster/contracts";
import { Button, Notice, Screen, TextField } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { resetErrorMessage } from "@/lib/auth-errors";
import { useSession } from "@/features/session/SessionProvider";

export default function ResetPassword() {
  const { refresh } = useSession();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = handleSubmit(async ({ password }) => {
    setError(null);
    const { error: err } = await supabase.auth.updateUser({ password });
    if (err) {
      setError(resetErrorMessage(err));
      return;
    }
    // Same security record the web app writes after a password change.
    await supabase.rpc("record_account_security_event", { p_kind: "password_changed" });
    await refresh();
    router.replace("/");
  });

  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title="Choose a new password" subtitle="At least 10 characters, with a letter and a number." />
      {error ? <Notice tone="error" message={error} /> : null}
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField label="New password" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
        )}
      />
      <Controller
        control={control}
        name="confirm"
        render={({ field, fieldState }) => (
          <TextField label="Confirm new password" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} secureTextEntry autoComplete="new-password" textContentType="newPassword" />
        )}
      />
      <Button label="Save password" loading={formState.isSubmitting} onPress={() => void onSubmit()} />
    </Screen>
  );
}
