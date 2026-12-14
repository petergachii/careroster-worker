import { useRef, useState } from "react";
import { View } from "react-native";
import * as Crypto from "expo-crypto";
import { Clock, LogIn, LogOut } from "lucide-react-native";
import type { AttendanceRefusal } from "@careroster/contracts";
import { AppText, Button, Card, Notice, TextField } from "@/components";
import { iconStroke, useTheme } from "@/theme";
import { supabase } from "@/lib/supabase";
import { log } from "@/lib/logger";
import { clockIn, clockOut, requestNoteException } from "../api";
import { useClockOutRequirements, useRefreshShifts } from "../hooks";
import { getLocationOnce } from "../location";
import { clockState, durationLabel, formatTime, type Attendance } from "../model";
import { Checkbox } from "./Checkbox";

type Props = {
  assignmentId: string;
  startsAt: string;
  endsAt: string;
  timeZone: string;
  attendance: Attendance;
  now: Date;
  locationEnabled: boolean;
  noteBeforeClockOut: boolean;
  participantNames: Record<string, string>;
};

/**
 * Clock in and out. Times come from the server; the app only collects what
 * the database asks for (a reason when late or early, whether the shift was
 * completed) and, if the organisation allows it and the worker agrees, one
 * location reading for that clock action.
 */
export function AttendancePanel(p: Props) {
  const t = useTheme();
  const refresh = useRefreshShifts();
  const state = clockState({ startsAt: p.startsAt, endsAt: p.endsAt }, p.attendance, p.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<AttendanceRefusal | null>(null);
  const [lateReason, setLateReason] = useState("");
  const [earlyReason, setEarlyReason] = useState("");
  const [completed, setCompleted] = useState<boolean | null>(null);
  const [tasks, setTasks] = useState("");
  const [share, setShare] = useState(false);
  const [noteReason, setNoteReason] = useState("");
  const [noteRequestSent, setNoteRequestSent] = useState(false);
  // One id per attempt: a retry after a dropped connection re-sends the same id, so it can't record twice.
  const inId = useRef<string | null>(null);
  const outId = useRef<string | null>(null);

  const reqs = useClockOutRequirements(p.assignmentId, state.step === "clockOut" && p.noteBeforeClockOut);
  const noteBlocked = refusal?.kind === "note_required" || (reqs.data ? !reqs.data.can_clock_out : false);
  const missingIds = refusal?.kind === "note_required" ? refusal.participantIds : (reqs.data?.missing_participant_ids ?? []);
  const pendingApproval = noteRequestSent || reqs.data?.exception === "pending";

  const location = async () => {
    if (!p.locationEnabled || !share) return null;
    const loc = await getLocationOnce();
    if (!loc) setError("Your location wasn't available, so it wasn't recorded.");
    return loc;
  };

  const doClockIn = async () => {
    setBusy(true);
    setError(null);
    try {
      inId.current ??= Crypto.randomUUID();
      const r = await clockIn(supabase, { assignmentId: p.assignmentId, requestId: inId.current, location: await location(), lateReason });
      if (!r.ok) {
        setRefusal(r.refusal);
        inId.current = null; // the server recorded nothing; the next attempt is new
        return;
      }
      inId.current = null;
      setRefusal(null);
      log.info("attendance.clocked_in");
      await refresh();
    } catch (e) {
      setError((e as Error).message); // keep the id so a retry can't record twice
    } finally {
      setBusy(false);
    }
  };

  const doClockOut = async () => {
    setError(null);
    if (completed === null) return setError("Say whether you completed the shift.");
    if (!completed && tasks.trim().length < 3) return setError("Describe what wasn't completed.");
    setBusy(true);
    try {
      outId.current ??= Crypto.randomUUID();
      const r = await clockOut(supabase, {
        assignmentId: p.assignmentId,
        requestId: outId.current,
        completed,
        incompleteTasks: tasks,
        earlyReason,
        location: await location(),
      });
      if (!r.ok) {
        setRefusal(r.refusal);
        outId.current = null;
        return;
      }
      outId.current = null;
      setRefusal(null);
      log.info("attendance.clocked_out");
      await refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const askNoteException = async () => {
    setBusy(true);
    setError(null);
    try {
      await requestNoteException(supabase, p.assignmentId, noteReason);
      setNoteRequestSent(true);
      void reqs.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const consent = p.locationEnabled ? (
    <Checkbox
      checked={share}
      onChange={setShare}
      label={`Share my location for this ${state.step === "clockOut" ? "clock-out" : "clock-in"} only. It's recorded once, never tracked.`}
    />
  ) : null;

  let body: React.ReactNode;
  switch (state.step) {
    case "done":
      body = (
        <View style={{ gap: t.spacing.xs }}>
          <Row k="Clocked in" v={formatTime(p.attendance!.clock_in_at!, p.timeZone)} />
          <Row k="Clocked out" v={formatTime(p.attendance!.clock_out_at!, p.timeZone)} />
          <Row k="Worked" v={durationLabel(p.attendance!.worked_minutes ?? 0)} />
          {p.attendance!.shift_completed === false ? <Row k="Not completed" v={p.attendance!.incomplete_tasks ?? ""} /> : null}
        </View>
      );
      break;
    case "notYet":
      body = <AppText tone="muted">Clock-in opens at {formatTime(state.opensAt.toISOString(), p.timeZone)} (60 minutes before the start).</AppText>;
      break;
    case "missed":
      body = <AppText tone="muted">This shift ended without a clock-in. Your coordinator will record your attendance — contact them if you worked it.</AppText>;
      break;
    case "clockIn": {
      const askLate = state.needsLateReason || refusal?.kind === "late_reason";
      const minutes = refusal?.kind === "late_reason" ? refusal.minutes : state.lateMinutes;
      body = (
        <View style={{ gap: t.spacing.md }}>
          <AppText>
            Starts at <AppText variant="bodyStrong">{formatTime(p.startsAt, p.timeZone)}</AppText>
            {state.lateMinutes > 0 ? <AppText tone="danger"> · you&apos;re {state.lateMinutes} min late</AppText> : null}
          </AppText>
          {askLate ? (
            <TextField label="Reason for arriving late" hint={`You're ${minutes} minutes late. A short reason is required.`} value={lateReason} onChangeText={setLateReason} multiline maxLength={500} />
          ) : null}
          {consent}
          <Button
            label="Clock in"
            icon={<LogIn size={t.iconSize.md} color={t.colors.onPrimary} />}
            loading={busy}
            disabled={askLate && lateReason.trim().length < 3}
            onPress={doClockIn}
          />
        </View>
      );
      break;
    }
    case "clockOut": {
      const askEarly = state.needsEarlyReason || refusal?.kind === "early_reason";
      body = (
        <View style={{ gap: t.spacing.md }}>
          <AppText>
            Clocked in at <AppText variant="bodyStrong">{formatTime(p.attendance!.clock_in_at!, p.timeZone)}</AppText> · {durationLabel(state.workedMinutes)} so far
          </AppText>
          <View style={{ gap: t.spacing.sm }}>
            <AppText variant="label">Did you complete everything planned for this shift?</AppText>
            <View style={{ flexDirection: "row", gap: t.spacing.sm }} accessibilityRole="radiogroup">
              <Button style={{ flex: 1 }} variant={completed === true ? "primary" : "ghost"} label="Yes" accessibilityState={{ selected: completed === true }} onPress={() => setCompleted(true)} />
              <Button style={{ flex: 1 }} variant={completed === false ? "primary" : "ghost"} label="No" accessibilityState={{ selected: completed === false }} onPress={() => setCompleted(false)} />
            </View>
          </View>
          {completed === false ? <TextField label="What wasn't completed, and why?" value={tasks} onChangeText={setTasks} multiline maxLength={2000} /> : null}
          {askEarly ? (
            <TextField
              label="Reason for finishing early"
              hint={`You're finishing ${refusal?.kind === "early_reason" ? refusal.minutes : state.earlyMinutes} minutes early.`}
              value={earlyReason}
              onChangeText={setEarlyReason}
              multiline
              maxLength={500}
            />
          ) : null}
          {noteBlocked ? (
            <View style={{ gap: t.spacing.sm }}>
              <Notice
                tone="info"
                title="Progress note needed first"
                message={`Your organisation needs a submitted progress note before you clock out${
                  missingIds.length ? ` (still missing: ${missingIds.map((id) => p.participantNames[id] ?? "a participant").join(", ")})` : ""
                }. Progress notes come to this app in a later update; for now, write it in CareRoster on the web.`}
              />
              {pendingApproval ? (
                <AppText tone="muted">Request sent. Try clocking out again once your coordinator has approved it.</AppText>
              ) : reqs.data?.exception === "approved" ? null : (
                <>
                  <TextField label="Can't write it now? Tell your coordinator why" value={noteReason} onChangeText={setNoteReason} multiline maxLength={1000} />
                  <Button variant="secondary" label="Ask coordinator to approve" loading={busy} disabled={noteReason.trim().length < 3} onPress={askNoteException} />
                </>
              )}
            </View>
          ) : null}
          {consent}
          <Button
            label="Clock out"
            icon={<LogOut size={t.iconSize.md} color={t.colors.onPrimary} />}
            loading={busy}
            disabled={askEarly && earlyReason.trim().length < 3}
            onPress={doClockOut}
          />
        </View>
      );
      break;
    }
  }

  return (
    <Card style={{ gap: t.spacing.md }} accessibilityLabel="Attendance">
      <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm }}>
        <Clock size={t.iconSize.md} color={t.colors.primary} strokeWidth={iconStroke} />
        <AppText variant="heading">Attendance</AppText>
      </View>
      {error ? <Notice tone="error" message={error} /> : null}
      {body}
    </Card>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: "row", gap: t.spacing.md }}>
      <AppText tone="muted" style={{ width: 110 }}>
        {k}
      </AppText>
      <AppText style={{ flex: 1 }}>{v}</AppText>
    </View>
  );
}
