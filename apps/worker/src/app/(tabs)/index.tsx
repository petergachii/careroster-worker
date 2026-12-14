import { useState } from "react";
import { RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { AppText, Button, Card, Notice, PlannedSection, Screen } from "@/components";
import { useActiveMembership, useSession } from "@/features/session/SessionProvider";
import { visibleTabs } from "@/features/session/access";
import { ShiftCard } from "@/features/shifts/components/ShiftCard";
import { useMyShifts, useNow, useOrgSettings } from "@/features/shifts/hooks";
import { clockState, groupShifts, nextShift } from "@/features/shifts/model";
import { useTheme } from "@/theme";

const DAY = 86_400_000;

function greeting(hour: number) {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const t = useTheme();
  const m = useActiveMembership();
  const { state } = useSession();
  const now = useNow();
  const org = useOrgSettings();
  const tz = org.data?.timezone ?? "Australia/Melbourne";
  const canShifts = visibleTabs(m).shifts;
  const [range] = useState(() => ({ from: new Date(Date.now() - DAY), to: new Date(Date.now() + 60 * DAY) }));
  const shifts = useMyShifts("home", range);
  const list = shifts.data ?? [];
  const next = nextShift(list, now);
  const offers = groupShifts(list, now, tz).offers;
  const started = next ? new Date(next.startsAt).getTime() <= now.getTime() : false;
  const opensSoon = next ? clockState(next, null, now).step === "clockIn" : false;
  const today = new Intl.DateTimeFormat("en-AU", { timeZone: tz, weekday: "long", day: "numeric", month: "long" }).format(now);
  const hour = Number(new Intl.DateTimeFormat("en-AU", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).format(now));

  return (
    <Screen refreshControl={<RefreshControl refreshing={shifts.isRefetching} onRefresh={() => void shifts.refetch()} tintColor={t.colors.primary} />}>
      <View style={{ backgroundColor: t.colors.band, borderRadius: t.radius.xl, padding: t.spacing.xl, gap: t.spacing.xs }}>
        <AppText variant="small" tone="onBand">
          {today}
        </AppText>
        <AppText variant="title" tone="onBand">
          {greeting(Number.isFinite(hour) ? hour : now.getHours())}
        </AppText>
        <AppText variant="small" tone="onBand">
          {m?.organisationName}
          {state.status === "ready" && state.memberships.length > 1 ? ` · ${state.memberships.length} organisations` : ""}
        </AppText>
      </View>

      {canShifts ? (
        <>
          {shifts.error ? <Notice tone="error" message={(shifts.error as Error).message} /> : null}
          {offers.length ? (
            <Notice
              tone="info"
              title={`${offers.length} shift${offers.length > 1 ? "s" : ""} waiting for your answer`}
              message="Open My Shifts to accept or decline."
            />
          ) : null}
          <View style={{ gap: t.spacing.sm }}>
            <AppText variant="heading">{started ? "Your current shift" : "Your next shift"}</AppText>
            {shifts.notLinked ? (
              <AppText tone="muted">Your login isn&apos;t linked to an employee record here yet. Ask your coordinator.</AppText>
            ) : shifts.isLoading ? (
              <AppText tone="muted">Loading…</AppText>
            ) : next ? (
              <>
                <ShiftCard shift={next} timeZone={tz} onPress={() => router.push({ pathname: "/shift/[id]", params: { id: next.shiftId } })} />
                {opensSoon ? (
                  <Button label="Open shift to clock in or out" onPress={() => router.push({ pathname: "/shift/[id]", params: { id: next.shiftId } })} />
                ) : null}
              </>
            ) : (
              <Card>
                <AppText tone="muted">Nothing rostered in the next 60 days.</AppText>
              </Card>
            )}
          </View>
        </>
      ) : null}

      <PlannedSection title="To do" phase="Phases 3–4" items={["Progress notes to write", "Documents that are expiring or missing", "Important notifications"]} />
    </Screen>
  );
}
