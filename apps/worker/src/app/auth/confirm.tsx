import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { ActivityIndicator } from "react-native";
import { Button, Notice, Screen } from "@/components";
import { AuthHeader } from "@/components/AuthHeader";
import { supabase } from "@/lib/supabase";
import { parseLink } from "@/lib/deep-links";
import { linkErrorMessage } from "@/lib/auth-errors";
import { log } from "@/lib/logger";
import { useSession } from "@/features/session/SessionProvider";

/** Landing for links in Supabase emails (confirmation, password recovery, invites). */
export default function ConfirmLink() {
  const params = useLocalSearchParams<Record<string, string>>();
  const { refresh } = useSession();
  const [failed, setFailed] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // a link token works once; never submit it twice
    ran.current = true;
    const action = parseLink("auth/confirm", params);
    void (async () => {
      let ok = false;
      if (action.kind === "verify-otp") {
        ok = !(await supabase.auth.verifyOtp({ type: action.type, token_hash: action.tokenHash })).error;
      } else if (action.kind === "exchange-code") {
        ok = !(await supabase.auth.exchangeCodeForSession(action.code)).error;
      }
      if (!ok) {
        log.info("auth.link_failed");
        setFailed(true);
        return;
      }
      await refresh();
      router.replace(action.kind === "verify-otp" || action.kind === "exchange-code" ? action.next : "/");
    })();
  }, [params, refresh]);

  return (
    <Screen edges={["top", "bottom"]}>
      <AuthHeader title={failed ? "Link not valid" : "Checking your link…"} />
      {failed ? (
        <>
          <Notice tone="error" message={linkErrorMessage()} />
          <Button label="Go to sign in" onPress={() => router.replace("/sign-in")} />
        </>
      ) : (
        <ActivityIndicator accessibilityLabel="Checking your link" />
      )}
    </Screen>
  );
}
