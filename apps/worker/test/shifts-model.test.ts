import {
  checklistOpen,
  clockState,
  dayKey,
  groupShifts,
  monthGrid,
  nextShift,
  participantName,
  shiftTimes,
  shiftsByDay,
  type MyShift,
} from "@/features/shifts/model";

const TZ = "Australia/Melbourne"; // UTC+11 in December
const MIN = 60_000;
// 10:00 on Mon 16 Dec 2026 in Melbourne
const NOW = new Date("2026-12-15T23:00:00Z");

function shift(over: Partial<MyShift> & { startsAt: string; endsAt: string }): MyShift {
  return {
    assignmentId: Math.random().toString(36).slice(2),
    assignmentStatus: "accepted",
    shiftId: "s",
    title: "Support",
    category: "personal_care",
    shiftStatus: "published",
    location: null,
    suburb: null,
    participants: [],
    ...over,
  };
}

describe("time zone handling", () => {
  it("puts a UTC evening into the next Melbourne day", () => {
    expect(dayKey("2026-12-15T23:00:00Z", TZ)).toBe("2026-12-16");
    expect(dayKey("2026-12-15T12:00:00Z", TZ)).toBe("2026-12-15");
  });

  it("formats times in the organisation's zone and marks overnight shifts", () => {
    const day = shiftTimes("2026-12-15T22:00:00Z", "2026-12-16T04:00:00Z", TZ);
    expect(day.day).toMatch(/16 Dec/);
    expect(day.time).toMatch(/9:00\s?am – 3:00\s?pm/);
    const overnight = shiftTimes("2026-12-16T09:00:00Z", "2026-12-16T21:00:00Z", TZ);
    expect(overnight.time).toMatch(/8:00\s?pm – .*17 Dec, 8:00\s?am/);
  });
});

describe("groupShifts", () => {
  it("splits offers, today, upcoming and completed", () => {
    const today = shift({ startsAt: "2026-12-16T01:00:00Z", endsAt: "2026-12-16T05:00:00Z" });
    const running = shift({ startsAt: "2026-12-15T20:00:00Z", endsAt: "2026-12-16T01:00:00Z" });
    const tomorrow = shift({ startsAt: "2026-12-17T01:00:00Z", endsAt: "2026-12-17T05:00:00Z" });
    const offer = shift({ assignmentStatus: "offered", startsAt: "2026-12-18T01:00:00Z", endsAt: "2026-12-18T05:00:00Z" });
    const done = shift({ startsAt: "2026-12-14T01:00:00Z", endsAt: "2026-12-14T05:00:00Z" });
    const cancelled = shift({ shiftStatus: "cancelled", startsAt: "2026-12-19T01:00:00Z", endsAt: "2026-12-19T05:00:00Z" });
    const declined = shift({ assignmentStatus: "declined", startsAt: "2026-12-20T01:00:00Z", endsAt: "2026-12-20T05:00:00Z" });
    const g = groupShifts([tomorrow, offer, done, today, running, cancelled, declined], NOW, TZ);
    expect(g.today).toEqual([running, today]);
    expect(g.upcoming).toEqual([tomorrow, offer]);
    expect(g.offers).toEqual([offer]);
    expect(g.completed).toEqual([cancelled, done]); // newest first
    expect([...g.today, ...g.upcoming, ...g.completed]).not.toContain(declined);
  });

  it("finds the next confirmed shift, skipping offers and ended shifts", () => {
    const offer = shift({ assignmentStatus: "offered", startsAt: "2026-12-16T00:00:00Z", endsAt: "2026-12-16T02:00:00Z" });
    const ended = shift({ startsAt: "2026-12-15T10:00:00Z", endsAt: "2026-12-15T12:00:00Z" });
    const later = shift({ startsAt: "2026-12-17T00:00:00Z", endsAt: "2026-12-17T02:00:00Z" });
    const soon = shift({ assignmentStatus: "assigned", startsAt: "2026-12-16T03:00:00Z", endsAt: "2026-12-16T05:00:00Z" });
    expect(nextShift([offer, ended, later, soon], NOW)).toBe(soon);
    expect(nextShift([offer, ended], NOW)).toBeNull();
  });
});

describe("clockState (mirrors the database rules)", () => {
  const s = { startsAt: "2026-12-16T00:00:00Z", endsAt: "2026-12-16T04:00:00Z" };
  const at = (iso: string, mins = 0) => new Date(new Date(iso).getTime() + mins * MIN);

  it("opens clock-in 60 minutes before the start", () => {
    expect(clockState(s, null, at(s.startsAt, -61)).step).toBe("notYet");
    expect(clockState(s, null, at(s.startsAt, -60))).toEqual({ step: "clockIn", lateMinutes: 0, needsLateReason: false });
  });

  it("asks for a late reason after 10 minutes", () => {
    expect(clockState(s, null, at(s.startsAt, 10))).toMatchObject({ lateMinutes: 10, needsLateReason: false });
    expect(clockState(s, null, at(s.startsAt, 11))).toMatchObject({ lateMinutes: 11, needsLateReason: true });
  });

  it("reports a missed shift once it has ended without a clock-in", () => {
    expect(clockState(s, null, at(s.endsAt, 1)).step).toBe("missed");
  });

  it("asks for an early reason when finishing more than 10 minutes early", () => {
    const att = { clock_in_at: s.startsAt, clock_out_at: null, worked_minutes: null, shift_completed: null, incomplete_tasks: null };
    expect(clockState(s, att, at(s.endsAt, -11))).toMatchObject({ step: "clockOut", needsEarlyReason: true, earlyMinutes: 11 });
    expect(clockState(s, att, at(s.endsAt, -10))).toMatchObject({ needsEarlyReason: false, workedMinutes: 230 });
    expect(clockState(s, { ...att, clock_out_at: s.endsAt }, at(s.endsAt)).step).toBe("done");
  });

  it("keeps checklists open from clock-in until 12 hours after clock-out", () => {
    const att = { clock_in_at: s.startsAt, clock_out_at: null, worked_minutes: null, shift_completed: null, incomplete_tasks: null };
    expect(checklistOpen(null, NOW)).toBe(false);
    expect(checklistOpen(att, NOW)).toBe(true);
    expect(checklistOpen({ ...att, clock_out_at: s.endsAt }, at(s.endsAt, 12 * 60 - 1))).toBe(true);
    expect(checklistOpen({ ...att, clock_out_at: s.endsAt }, at(s.endsAt, 12 * 60 + 1))).toBe(false);
  });
});

describe("calendar", () => {
  it("builds Monday-first weeks covering the month", () => {
    const weeks = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(weeks[0][0]).toEqual({ key: "2026-11-30", day: 30, inMonth: false });
    expect(weeks[0][1]).toEqual({ key: "2026-12-01", day: 1, inMonth: true });
    expect(weeks.flat().filter((d) => d.inMonth)).toHaveLength(31);
    for (const w of weeks) expect(w).toHaveLength(7);
  });

  it("files shifts under their local start day", () => {
    const a = shift({ startsAt: "2026-12-15T23:30:00Z", endsAt: "2026-12-16T03:00:00Z" });
    const map = shiftsByDay([a], TZ);
    expect(map.get("2026-12-16")).toEqual([a]);
    expect(map.get("2026-12-15")).toBeUndefined();
  });
});

it("uses the preferred name", () => {
  expect(participantName({ first_name: "Robert", last_name: "Lee", preferred_name: "Bob" })).toBe("Bob Lee");
  expect(participantName({ first_name: "Robert", last_name: "Lee", preferred_name: " " })).toBe("Robert Lee");
});
