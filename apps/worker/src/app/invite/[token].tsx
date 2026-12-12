import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { AppText, Button, Card, Notice, Screen } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { parseLink } from "@/lib/deep-links";
import { pendingInvite } from "@/lib/pending-invite";
import { env } from "@/lib/env";
import { useSession } from "@/features/session/SessionProvider";

const invitationSchema = z.object({
  organisation_name: z.string(),
  role: z.string(),
  role_name: z.string().nullish(),
  email: z.string(),
  status: z.enum(["open", "accepted", "revoked", "expired"]),
});

const CLOSED = {
  accepted: "This invitation has already been used. Sign in to continue.",
  expired: "This invitation has expired. Ask your administrator to send a new one.",
  revoked: "This invitation has been withdrawn. Ask your administrator if you think this is a mistake.",
} as const;

/** CareRoster staff invitation. The database checks the token, expiry and that the email matches. */
export default function Invitation() {
  const { token: raw } = useLocalSearchParams<{ token: string }>();
  const action = parseLink(`invite/${raw ?? ""}`, {});
  const token = action.kind === "invitation" ? action.token : null;
  const { state, refresh } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  const invite = useQuery({
    queryKey: ["invitation", token],
    enabled: !!token,
    queryFn: async () => {
      const { data, error: err } = await supabase.rpc("get_invitation", { p_token: token! });
      if (err) throw err;
      const parsed = invitationSchema.safeParse(data);
      return parsed.success ? parsed.data : null;
    },
  });

  const accept = async () => {
    if (!token) return;
    setAccepting(true);
    setError(null);
    const { error: err } = await supabase.rpc("accept_invitation", { p_token: token });
    setAccepting(false);
    if (err) {
      setError(err.message.includes("email") ? "This invitation was sent to a different email address. Sign in with that address." : "We couldn't accept this invitation. Try again.");
      return;
    }
    await refresh();
    router.replace("/");
  };

  const signIn = () => {
    if (token) pendingInvite.set(token);
    router.replace("/sign-in");
  };

  const setUpAccount = () => {
    if (token) void WebBrowser.openBrowserAsync(`${env.webUrl}/invite/${token}`);
  };

  if (!token) {
    return (
      <Screen edges={["top", "bottom"]}>
        <AuthHeader title="Invitation" />
        <Notice tone="error" message="This invitation link isn't valid." />
      </Screen>
    );
  }

  const data = invite.data;
  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title="Invitation" />
      {invite.isLoading ? <ActivityIndicator accessibilityLabel="Loading invitation" /> : null}
      {invite.isError ? <Notice tone="error" message="We couldn't load this invitation. Check your connection and try again." /> : null}
      {invite.isSuccess && !data ? <Notice tone="error" message="This invitation link isn't valid." /> : null}
      {data && data.status !== "open" ? <Notice tone="error" message={CLOSED[data.status]} /> : null}
      {data && data.status === "open" ? (
        <>
          <Card style={{ gap: 4 }}>
            <AppText variant="heading">{data.organisation_name}</AppText>
            <AppText tone="muted">Role: {data.role_name || data.role}</AppText>
            <AppText tone="muted">Sent to {data.email}</AppText>
          </Card>
          {error ? <Notice tone="error" message={error} /> : null}
          {state.status === "ready" || state.status === "noAccess" ? (
            <Button label="Accept invitation" loading={accepting} onPress={() => void accept()} />
          ) : (
            <>
              <Button label="I have an account: sign in" onPress={signIn} />
              <Button label="Set up my account" variant="secondary" onPress={setUpAccount} />
              <AppText variant="small" tone="muted">
                Setting up your account opens the CareRoster website, where you choose your password. Then come back and sign in.
              </AppText>
            </>
          )}
        </>
      ) : null}
    </Screen>
  );
}
