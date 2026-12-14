import { ATTENDANCE_RULES } from "@careroster/contracts";

/**
 * Pure shift logic for the worker app: grouping, times in the organisation's
 * time zone, and what the attendance panel should offer. The database checks
 * every action again; nothing here grants access.
 */

export type AssignmentStatus = "offered" | "assigned" | "accepted" | "declined" | "cancelled" | (string & {});

export type ParticipantName = { first_name: string; last_name: string; preferred_name: string | null };

export type MyShift = {
  assignmentId: string;
  assignmentStatus: AssignmentStatus;
  shiftId: string;
  title: string;
  category: string;
  shiftStatus: string;
  startsAt: string;
  endsAt: string;
  location: string | null;
  suburb: string | null;
  participants: string[];
};

export type Attendance = {
  clock_in_at: string | null;
  clock_out_at: string | null;
  worked_minutes: number | null;
  shift_completed: boolean | null;
  incomplete_tasks: string | null;
} | null;

const MIN = 60_000;

export function participantName(p: ParticipantName): string {
  const first = p.preferred_name?.trim() || p.first_name;
  return `${first} ${p.last_name}`.trim();
}

export const isConfirmed = (s: AssignmentStatus) => s === "assigned" || s === "accepted";
export const needsResponse = (s: AssignmentStatus) => s === "offered" || s === "assigned";

/** "2026-12-16" for an instant, in a time zone. */
export function dayKey(iso: string | Date, timeZone: string): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)).replace(/\s/g, " ").toLowerCase();
}

export function formatDay(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-AU", { timeZone, weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
}

/** "Mon 16 Dec", "9:00 am – 3:00 pm" (the end day is added when the shift runs overnight). */
export function shiftTimes(startsAt: string, endsAt: string, timeZone: string) {
  const overnight = dayKey(startsAt, timeZone) !== dayKey(endsAt, timeZone);
  return {
    day: formatDay(startsAt, timeZone),
    time: `${formatTime(startsAt, timeZone)} – ${overnight ? `${formatDay(endsAt, timeZone)}, ` : ""}${formatTime(endsAt, timeZone)}`,
  };
}

export function durationLabel(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")} min`;
}

export type ShiftGroups = { offers: MyShift[]; today: MyShift[]; upcoming: MyShift[]; completed: MyShift[] };

/**
 * Offers (waiting for the worker's answer), today, upcoming and completed.
 * Cancelled or declined allocations only appear under Completed, as history.
 */
export function groupShifts(shifts: MyShift[], now: Date, timeZone: string): ShiftGroups {
  const today = dayKey(now, timeZone);
  const t = now.getTime();
  const g: ShiftGroups = { offers: [], today: [], upcoming: [], completed: [] };
  const live = (s: MyShift) => s.shiftStatus !== "cancelled" && ["offered", "assigned", "accepted"].includes(s.assignmentStatus);
  for (const s of shifts) {
    const ended = new Date(s.endsAt).getTime() <= t;
    if (ended || !live(s)) {
      if (ended || s.shiftStatus === "cancelled") g.completed.push(s);
      continue;
    }
    if (needsResponse(s.assignmentStatus)) g.offers.push(s);
    // A shift that started before today and is still running counts as today.
    if (dayKey(s.startsAt, timeZone) <= today) g.today.push(s);
    else g.upcoming.push(s);
  }
  const asc = (a: MyShift, b: MyShift) => a.startsAt.localeCompare(b.startsAt);
  g.offers.sort(asc);
  g.today.sort(asc);
  g.upcoming.sort(asc);
  g.completed.sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return g;
}

/** The worker's next confirmed shift that hasn't ended. */
export function nextShift(shifts: MyShift[], now: Date): MyShift | null {
  const t = now.getTime();
  return (
    shifts
      .filter((s) => isConfirmed(s.assignmentStatus) && s.shiftStatus !== "cancelled" && new Date(s.endsAt).getTime() > t)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0] ?? null
  );
}

export type ClockState =
  | { step: "notYet"; opensAt: Date }
  | { step: "clockIn"; lateMinutes: number; needsLateReason: boolean }
  | { step: "missed" }
  | { step: "clockOut"; workedMinutes: number; earlyMinutes: number; needsEarlyReason: boolean }
  | { step: "done" };

/** What the attendance panel offers right now. Mirrors the web panel and the database rules. */
export function clockState(shift: { startsAt: string; endsAt: string }, attendance: Attendance, now: Date): ClockState {
  const t = now.getTime();
  const start = new Date(shift.startsAt).getTime();
  const end = new Date(shift.endsAt).getTime();
  if (attendance?.clock_out_at) return { step: "done" };
  if (attendance?.clock_in_at) {
    const early = Math.floor((end - t) / MIN);
    return {
      step: "clockOut",
      workedMinutes: Math.max(0, Math.floor((t - new Date(attendance.clock_in_at).getTime()) / MIN)),
      earlyMinutes: Math.max(0, early),
      needsEarlyReason: early > ATTENDANCE_RULES.earlyGraceMinutes,
    };
  }
  const opensAt = new Date(start - ATTENDANCE_RULES.clockInOpensMinutes * MIN);
  if (t < opensAt.getTime()) return { step: "notYet", opensAt };
  if (t > end) return { step: "missed" };
  const late = Math.floor((t - start) / MIN);
  return { step: "clockIn", lateMinutes: Math.max(0, late), needsLateReason: late > ATTENDANCE_RULES.lateGraceMinutes };
}

/** Checklists open at clock-in and stay open for a while after clock-out. */
export function checklistOpen(attendance: Attendance, now: Date): boolean {
  if (!attendance?.clock_in_at) return false;
  if (!attendance.clock_out_at) return true;
  return new Date(attendance.clock_out_at).getTime() + ATTENDANCE_RULES.checklistHoursAfterClockOut * 3_600_000 > now.getTime();
}

export type CalendarDay = { key: string; day: number; inMonth: boolean };

/** Weeks (Monday first) covering a month, as calendar date keys. */
export function monthGrid(year: number, monthIndex: number): CalendarDay[][] {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const start = new Date(Date.UTC(year, monthIndex, 1 - offset));
  const weeks: CalendarDay[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(start.getTime() + (w * 7 + d) * 86_400_000);
      week.push({ key: date.toISOString().slice(0, 10), day: date.getUTCDate(), inMonth: date.getUTCMonth() === monthIndex });
    }
    if (w >= 4 && !week.some((x) => x.inMonth)) break;
    weeks.push(week);
  }
  return weeks;
}

export function shiftsByDay(shifts: MyShift[], timeZone: string): Map<string, MyShift[]> {
  const map = new Map<string, MyShift[]>();
  for (const s of shifts) {
    const k = dayKey(s.startsAt, timeZone);
    map.set(k, [...(map.get(k) ?? []), s]);
  }
  for (const list of map.values()) list.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return map;
}

/** The first and last instants a month view needs (with a day either side for time zones). */
export function monthRange(year: number, monthIndex: number): { from: Date; to: Date } {
  return { from: new Date(Date.UTC(year, monthIndex, 1) - 86_400_000 * 7), to: new Date(Date.UTC(year, monthIndex + 1, 1) + 86_400_000 * 7) };
}

export const STATUS_LABEL: Record<string, string> = {
  offered: "Offered",
  assigned: "Assigned",
  accepted: "Accepted",
  declined: "Declined",
  cancelled: "Cancelled",
};
