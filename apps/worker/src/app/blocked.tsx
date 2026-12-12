import { Button, Notice, Screen } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { useSession } from "@/features/session/SessionProvider";

const MESSAGES = {
  passkeySetup: {
    title: "Set up a passkey to continue",
    body: "Your organisation now requires a passkey. Set one up on the CareRoster website (Account → Security), then sign in here again. Adding a passkey on the phone comes in a later update.",
  },
  no_membership: {
    title: "No active organisation",
    body: "Your account isn't an active member of an organisation. Ask your coordinator to check your invitation.",
  },
  suspended: {
    title: "Access paused",
    body: "Your organisation's access to CareRoster is paused. Contact your coordinator.",
  },
  not_worker: {
    title: "This app is for support workers",
    body: "Your role doesn't include working shifts. Use the CareRoster website for management.",
  },
  error: {
    title: "CareRoster can't be reached",
    body: "Check your connection and try again.",
  },
} as const;

export default function Blocked() {
  const { state, refresh, signOut } = useSession();
  const key =
    state.status === "passkeySetup" ? "passkeySetup" : state.status === "noAccess" ? state.reason : "error";
  const m = MESSAGES[key];
  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title={m.title} />
      <Notice tone={key === "error" ? "error" : "info"} message={m.body} />
      <Button label="Try again" variant="secondary" onPress={() => void refresh()} />
      <Button label="Sign out" variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
