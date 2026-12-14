import { useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";
import { router } from "expo-router";
import { CalendarDays, CalendarX2, List } from "lucide-react-native";
import { AppText, Button, EmptyState, Notice, Screen } from "@/components";
import { iconStroke, useTheme } from "@/theme";
import { ShiftCard } from "@/features/shifts/components/ShiftCard";
import { Segmented } from "@/features/shifts/components/Segmented";
import { MonthCalendar } from "@/features/shifts/components/MonthCalendar";
import { useMyShifts, useNow, useOrgSettings } from "@/features/shifts/hooks";
import { dayKey, formatDay, groupShifts, monthRange, shiftsByDay, type MyShift } from "@/features/shifts/model";

type Tab = "today" | "upcoming" | "completed";
const DAY = 86_400_000;

export default function MyShifts() {
  const t = useTheme();
  const now = useNow();
  const org = useOrgSettings();
  const tz = org.data?.timezone ?? "Australia/Melbourne";
  const [view, setView] = useState<"list" | "calendar">("list");
  const [tab, setTab] = useState<Tab>("today");

  // List: the last two weeks of history and the next 60 days (as on the web).
  const [listRange] = useState(() => ({ from: new Date(Date.now() - 14 * DAY), to: new Date(Date.now() + 60 * DAY) }));
  const list = useMyShifts("list", listRange, true);

  const todayKey = dayKey(now, tz);
  const [ym, setYm] = useState(() => ({ y: Number(todayKey.slice(0, 4)), m: Number(todayKey.slice(5, 7)) - 1 }));
  const [selected, setSelected] = useState(todayKey);
  const monthQ = useMemo(() => monthRange(ym.y, ym.m), [ym]);
  const month = useMyShifts(`month-${ym.y}-${ym.m}`, monthQ);

  const groups = useMemo(() => groupShifts(list.data ?? [], now, tz), [list.data, now, tz]);
  const byDay = useMemo(() => shiftsByDay(month.data ?? [], tz), [month.data, tz]);
  const active = view === "list" ? list : month;
  const open = (s: MyShift) => router.push({ pathname: "/shift/[id]", params: { id: s.shiftId } });

  const header = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <AppText variant="title">My Shifts</AppText>
      <Button
        variant="ghost"
        label={view === "list" ? "Calendar view" : "List view"}
        icon={view === "list" ? <CalendarDays size={t.iconSize.md} color={t.colors.primary} /> : <List size={t.iconSize.md} color={t.colors.primary} />}
        onPress={() => setView(view === "list" ? "calendar" : "list")}
      />
    </View>
  );

  if (list.notLinked) {
    return (
      <Screen>
        {header}
        <EmptyState
          icon={<CalendarX2 size={40} color={t.colors.textMuted} strokeWidth={iconStroke} />}
          title="No employee record yet"
          message="Your login isn't linked to an employee record in this organisation, so no shifts can be shown. Ask your coordinator to link it."
        />
      </Screen>
    );
  }

  const items = tab === "today" ? groups.today : tab === "upcoming" ? groups.upcoming : groups.completed;
  const emptyText = {
    today: "Nothing rostered for you today.",
    upcoming: "No upcoming shifts in the next 60 days.",
    completed: "No shifts in the last two weeks.",
  }[tab];

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={active.isRefetching} onRefresh={() => void active.refetch()} tintColor={t.colors.primary} />}
    >
      {header}
      {active.error ? <Notice tone="error" message={(active.error as Error).message} /> : null}

      {view === "list" ? (
        <>
          {groups.offers.length ? (
            <View style={{ gap: t.spacing.sm }}>
              <AppText variant="heading">Waiting for your answer</AppText>
              {groups.offers.map((s) => (
                <ShiftCard key={s.assignmentId} shift={s} timeZone={tz} onPress={() => open(s)} />
              ))}
            </View>
          ) : null}
          <Segmented<Tab>
            label="Which shifts"
            value={tab}
            onChange={setTab}
            options={[
              { value: "today", label: "Today", count: groups.today.length },
              { value: "upcoming", label: "Upcoming", count: groups.upcoming.length },
              { value: "completed", label: "Completed" },
            ]}
          />
          {list.isLoading ? (
            <AppText tone="muted">Loading your shifts…</AppText>
          ) : items.length ? (
            <View style={{ gap: t.spacing.sm }}>
              {items.map((s) => (
                <ShiftCard key={s.assignmentId} shift={s} timeZone={tz} onPress={() => open(s)} showDay={tab !== "today"} />
              ))}
            </View>
          ) : (
            <AppText tone="muted">{emptyText}</AppText>
          )}
        </>
      ) : (
        <>
          <MonthCalendar
            year={ym.y}
            month={ym.m}
            todayKey={todayKey}
            selectedKey={selected}
            byDay={byDay}
            onSelect={setSelected}
            onMonth={(d) => setYm(({ y, m }) => (m + d < 0 ? { y: y - 1, m: 11 } : m + d > 11 ? { y: y + 1, m: 0 } : { y, m: m + d }))}
          />
          <View style={{ gap: t.spacing.sm }}>
            <AppText variant="heading">{formatDay(`${selected}T12:00:00Z`, "UTC")}</AppText>
            {month.isLoading ? (
              <AppText tone="muted">Loading…</AppText>
            ) : (byDay.get(selected) ?? []).length ? (
              byDay.get(selected)!.map((s) => <ShiftCard key={s.assignmentId} shift={s} timeZone={tz} onPress={() => open(s)} showDay={false} />)
            ) : (
              <AppText tone="muted">No shifts on this day.</AppText>
            )}
          </View>
        </>
      )}
    </Screen>
  );
}
