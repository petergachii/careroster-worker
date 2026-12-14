import { useState } from "react";
import { View } from "react-native";
import { Check, X } from "lucide-react-native";
import { AppText, Button, Notice, TextField } from "@/components";
import { useTheme } from "@/theme";
import { supabase } from "@/lib/supabase";
import { respondToOffer } from "../api";
import { useRefreshShifts } from "../hooks";

/** Accept or decline an offer; confirm or decline an assignment. Declining asks first, with an optional reason. */
export function RespondBar({ assignmentId, status }: { assignmentId: string; status: string }) {
  const t = useTheme();
  const refresh = useRefreshShifts();
  const [busy, setBusy] = useState<"accept" | "decline" | null>(null);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  if (status !== "offered" && status !== "assigned") return null;

  const act = async (accept: boolean) => {
    setBusy(accept ? "accept" : "decline");
    setError(null);
    try {
      await respondToOffer(supabase, assignmentId, accept, accept ? undefined : reason);
      setDone(accept ? (status === "offered" ? "Shift accepted." : "Shift confirmed.") : "Shift declined. Your coordinator has been told.");
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (done) return <Notice tone="success" message={done} />;
  return (
    <View style={{ gap: t.spacing.md }}>
      <AppText variant="small">{status === "offered" ? "You've been offered this shift." : "You've been assigned this shift. Please confirm."}</AppText>
      {error ? <Notice tone="error" message={error} /> : null}
      {declining ? (
        <View style={{ gap: t.spacing.sm }}>
          <TextField label="Reason (optional)" hint="Helps your coordinator find someone else." value={reason} onChangeText={setReason} multiline maxLength={500} />
          <View style={{ flexDirection: "row", gap: t.spacing.sm }}>
            <Button style={{ flex: 1 }} variant="danger" label="Decline shift" loading={busy === "decline"} disabled={busy !== null} onPress={() => act(false)} />
            <Button style={{ flex: 1 }} variant="ghost" label="Keep it" disabled={busy !== null} onPress={() => setDeclining(false)} />
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: "row", gap: t.spacing.sm }}>
          <Button
            style={{ flex: 1 }}
            label={status === "offered" ? "Accept" : "Confirm"}
            icon={<Check size={t.iconSize.md} color={t.colors.onPrimary} />}
            loading={busy === "accept"}
            disabled={busy !== null}
            onPress={() => act(true)}
          />
          <Button
            style={{ flex: 1 }}
            variant="ghost"
            label="Decline"
            icon={<X size={t.iconSize.md} color={t.colors.primary} />}
            disabled={busy !== null}
            onPress={() => setDeclining(true)}
          />
        </View>
      )}
    </View>
  );
}
