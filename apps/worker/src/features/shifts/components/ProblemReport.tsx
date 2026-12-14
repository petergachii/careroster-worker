import { useState } from "react";
import { View } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { WORKER_EXCEPTION_KINDS, type WorkerExceptionKind } from "@careroster/contracts";
import { AppText, Button, Notice, TextField } from "@/components";
import { useTheme } from "@/theme";
import { supabase } from "@/lib/supabase";
import { reportProblem } from "../api";
import { useRefreshShifts } from "../hooks";

const LABELS: Record<WorkerExceptionKind, string> = {
  participant_cancellation: "Participant cancelled",
  interrupted_shift: "Shift was interrupted",
  emergency_termination: "Emergency — shift ended",
  worker_cancellation: "I can't do this shift",
};

/** Tell the coordinator something went wrong. Recorded as an attendance exception and notified straight away. */
export function ProblemReport({ shiftId, assignmentId }: { shiftId: string; assignmentId: string }) {
  const t = useTheme();
  const refresh = useRefreshShifts();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<WorkerExceptionKind>(WORKER_EXCEPTION_KINDS[0]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (sent) return <Notice tone="success" message="Reported to your coordinator." />;
  if (!open) {
    return (
      <Button
        variant="ghost"
        label="Report a problem with this shift"
        icon={<AlertTriangle size={t.iconSize.md} color={t.colors.primary} />}
        onPress={() => setOpen(true)}
      />
    );
  }
  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      await reportProblem(supabase, { shiftId, assignmentId, kind, reason: text });
      setSent(true);
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: t.spacing.sm }}>
      <AppText variant="label">What happened?</AppText>
      <View style={{ gap: t.spacing.xs }} accessibilityRole="radiogroup">
        {WORKER_EXCEPTION_KINDS.map((k) => (
          <Button key={k} variant={kind === k ? "primary" : "ghost"} label={LABELS[k]} accessibilityState={{ selected: kind === k }} onPress={() => setKind(k)} />
        ))}
      </View>
      <TextField label="Details" hint="Your coordinator is notified straight away. In an emergency call 000 first." value={text} onChangeText={setText} multiline maxLength={1000} />
      {error ? <Notice tone="error" message={error} /> : null}
      <View style={{ flexDirection: "row", gap: t.spacing.sm }}>
        <Button style={{ flex: 1 }} label="Send report" loading={busy} disabled={text.trim().length < 3} onPress={send} />
        <Button style={{ flex: 1 }} variant="ghost" label="Cancel" disabled={busy} onPress={() => setOpen(false)} />
      </View>
    </View>
  );
}
