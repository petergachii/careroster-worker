import { RefreshControl, Linking, Pressable, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { CalendarClock, ChevronRight, MapPin, Phone, ShieldAlert } from "lucide-react-native";
import { ATTENDANCE_RULES } from "@careroster/contracts";
import { AppText, Badge, Card, EmptyState, Notice, Screen } from "@/components";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { AttendancePanel } from "@/features/shifts/components/AttendancePanel";
import { ChecklistPanel } from "@/features/shifts/components/ChecklistPanel";
import { ProblemReport } from "@/features/shifts/components/ProblemReport";
import { RespondBar } from "@/features/shifts/components/RespondBar";
import { useNow, useOrgSettings, useShiftDetail } from "@/features/shifts/hooks";
import { checklistOpen, isConfirmed, participantName, shiftTimes, STATUS_LABEL } from "@/features/shifts/model";

const humanise = (v: string) => v.charAt(0).toUpperCase() + v.slice(1).replace(/_/g, " ");

export default function ShiftScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const now = useNow();
  const org = useOrgSettings();
  const q = useShiftDetail(id);
  const ic = { size: t.iconSize.sm, color: t.colors.textMuted, strokeWidth: iconStroke };

  if (q.isLoading || org.isLoading) {
    return (
      <Screen edges={[]}>
        <AppText tone="muted">Loading shift…</AppText>
      </Screen>
    );
  }
  const s = q.data;
  if (q.error || org.error || !s || !org.data) {
    return (
      <Screen edges={[]}>
        <EmptyState
          title="Shift not available"
          message={(q.error as Error | null)?.message ?? "This shift isn't one of yours, or it's no longer available."}
        />
      </Screen>
    );
  }

  const tz = org.data.timezone;
  const { day, time } = shiftTimes(s.startsAt, s.endsAt, tz);
  const cancelled = s.status === "cancelled" || s.assignment.status === "cancelled";
  const confirmed = isConfirmed(s.assignment.status) && !cancelled;
  const live = confirmed && s.status !== "draft";
  const names = Object.fromEntries(s.participants.map((p) => [p.id, participantName(p)]));
  const statusLabel = cancelled ? "Cancelled" : (STATUS_LABEL[s.assignment.status] ?? s.assignment.status);
  const notesOpen = live && new Date(s.startsAt).getTime() - ATTENDANCE_RULES.notesOpenMinutes * 60_000 <= now.getTime();

  return (
    <Screen edges={[]} refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} tintColor={t.colors.primary} />}>
      <Stack.Screen options={{ title: s.title }} />

      <View style={{ gap: t.spacing.xs }}>
        <View style={{ flexDirection: "row", gap: t.spacing.sm, alignItems: "center", flexWrap: "wrap" }}>
          <AppText variant="title" style={{ flexShrink: 1 }}>
            {s.title}
          </AppText>
          <Badge label={statusLabel} tone={cancelled ? "danger" : confirmed ? "success" : "warning"} />
        </View>
        <AppText tone="muted">{s.supportType?.name ?? humanise(s.category)}</AppText>
      </View>

      {cancelled ? <Notice tone="error" message="This shift has been cancelled." /> : null}

      {!cancelled && (s.assignment.status === "offered" || s.assignment.status === "assigned") ? (
        <Card>
          <RespondBar assignmentId={s.assignment.id} status={s.assignment.status} />
        </Card>
      ) : null}

      <Card style={{ gap: t.spacing.sm }}>
        <View style={{ flexDirection: "row", gap: t.spacing.sm }}>
          <CalendarClock {...ic} />
          <AppText style={{ flex: 1 }}>
            {day} · {time}
          </AppText>
        </View>
        {s.locationName || s.address ? (
          <View style={{ flexDirection: "row", gap: t.spacing.sm }}>
            <MapPin {...ic} />
            <AppText style={{ flex: 1 }}>{[s.locationName, s.address].filter(Boolean).join(" — ")}</AppText>
          </View>
        ) : null}
        {s.contactPhone ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`Call your coordinator, ${s.contactPhone}`}
            onPress={() => void Linking.openURL(`tel:${s.contactPhone!.replace(/[^\d+]/g, "")}`)}
            style={{ flexDirection: "row", gap: t.spacing.sm, alignItems: "center", minHeight: MIN_TOUCH }}
          >
            <Phone size={t.iconSize.sm} color={t.colors.primary} strokeWidth={iconStroke} />
            <AppText tone="primary">Coordinator: {s.contactPhone}</AppText>
          </Pressable>
        ) : null}
      </Card>

      {s.participants.length ? (
        <View style={{ gap: t.spacing.sm }}>
          <AppText variant="heading">{s.participants.length > 1 ? "Participants" : "Participant"}</AppText>
          {s.participants.map((p) => {
            const alerts = s.alerts.filter((a) => a.participant_id === p.id);
            const critical = alerts.some((a) => a.severity === "critical");
            return (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={`${participantName(p)}${alerts.length ? `, ${alerts.length} alert${alerts.length > 1 ? "s" : ""}` : ""}`}
                accessibilityHint="Opens their profile"
                onPress={() => router.push({ pathname: "/participant/[id]", params: { id: p.id } })}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: t.spacing.md,
                  padding: t.spacing.md,
                  minHeight: MIN_TOUCH,
                  borderRadius: t.radius.lg,
                  borderWidth: 1,
                  borderColor: critical ? t.colors.danger : t.colors.border,
                  backgroundColor: t.colors.surface,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.colors.accent, alignItems: "center", justifyContent: "center" }}>
                  <AppText variant="bodyStrong" style={{ color: t.colors.onAccent }}>
                    {(p.preferred_name || p.first_name).charAt(0)}
                    {p.last_name.charAt(0)}
                  </AppText>
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong">{participantName(p)}</AppText>
                  {alerts.length ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <ShieldAlert size={14} color={critical ? t.colors.danger : t.colors.warning} strokeWidth={iconStroke} />
                      <AppText variant="small" tone={critical ? "danger" : "muted"}>
                        {alerts.length} alert{alerts.length > 1 ? "s" : ""} — tap to read
                      </AppText>
                    </View>
                  ) : (
                    <AppText variant="small" tone="muted">
                      Profile, goals, contacts and risks
                    </AppText>
                  )}
                </View>
                <ChevronRight size={t.iconSize.md} color={t.colors.textMuted} strokeWidth={iconStroke} />
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {s.supportType?.workerInstructions || s.description ? (
        <Card style={{ gap: t.spacing.sm }}>
          <AppText variant="heading">Instructions</AppText>
          {s.supportType?.workerInstructions ? <AppText>{s.supportType.workerInstructions}</AppText> : null}
          {s.description ? <AppText tone="muted">{s.description}</AppText> : null}
        </Card>
      ) : null}

      {live ? (
        <AttendancePanel
          assignmentId={s.assignment.id}
          startsAt={s.startsAt}
          endsAt={s.endsAt}
          timeZone={tz}
          attendance={s.attendance}
          now={now}
          locationEnabled={org.data.locationEnabled}
          noteBeforeClockOut={org.data.noteBeforeClockOut}
          participantNames={names}
        />
      ) : null}

      {live ? <ChecklistPanel shiftId={s.shiftId} open={checklistOpen(s.attendance, now)} required={Boolean(s.supportType?.requiresChecklist)} /> : null}

      {notesOpen ? (
        <Notice tone="info" title="Progress notes" message="Writing progress notes in the app is coming in the next update. For now, write them in CareRoster on the web." />
      ) : null}

      {live && !s.attendance?.clock_out_at && now.getTime() < new Date(s.endsAt).getTime() + 6 * 3_600_000 ? (
        <ProblemReport shiftId={s.shiftId} assignmentId={s.assignment.id} />
      ) : null}
    </Screen>
  );
}
