import { clockIn, clockOut, fetchClockOutRequirements, fetchMyShifts, friendly, respondToOffer } from "@/features/shifts/api";

/** A tiny fake of the parts of supabase-js the shift API uses; records every call. */
function fakeClient(result: { data?: unknown; error?: unknown }) {
  const calls: { op: string; args: unknown[] }[] = [];
  const builder: Record<string, unknown> = {};
  for (const op of ["select", "eq", "gt", "lt", "neq", "in", "order", "maybeSingle", "single"]) {
    builder[op] = (...args: unknown[]) => {
      calls.push({ op, args });
      return builder;
    };
  }
  builder.then = (resolve: (v: unknown) => void) => resolve({ data: result.data ?? null, error: result.error ?? null });
  const client = {
    from: (table: string) => {
      calls.push({ op: "from", args: [table] });
      return builder;
    },
    rpc: jest.fn(async (name: string, args: unknown) => {
      calls.push({ op: "rpc", args: [name, args] });
      return { data: result.data ?? null, error: result.error ?? null };
    }),
  };
  return { client: client as never, calls };
}

describe("fetchMyShifts", () => {
  it("queries only the worker's live allocations and maps participants", async () => {
    const { client, calls } = fakeClient({
      data: [
        {
          id: "a1",
          status: "accepted",
          shifts: {
            id: "s1",
            title: "Morning support",
            category: "personal_care",
            status: "published",
            starts_at: "2026-12-16T00:00:00Z",
            ends_at: "2026-12-16T04:00:00Z",
            location_name: "Elm House",
            suburb: "Doveton",
            shift_participants: [{ participants: { first_name: "Robert", last_name: "Lee", preferred_name: "Bob" } }, { participants: null }],
          },
        },
      ],
    });
    const out = await fetchMyShifts(client, "emp-1", { from: new Date("2026-12-01T00:00:00Z"), to: new Date("2027-01-01T00:00:00Z") });
    expect(out).toEqual([
      expect.objectContaining({ assignmentId: "a1", shiftId: "s1", location: "Elm House", participants: ["Bob Lee"], assignmentStatus: "accepted" }),
    ]);
    expect(calls).toContainEqual({ op: "from", args: ["shift_assignments"] });
    expect(calls).toContainEqual({ op: "eq", args: ["employee_id", "emp-1"] });
    expect(calls).toContainEqual({ op: "neq", args: ["shifts.status", "draft"] });
    expect(calls).toContainEqual({ op: "in", args: ["status", ["offered", "assigned", "accepted"]] });
  });

  it("includes history only when asked", async () => {
    const { client, calls } = fakeClient({ data: [] });
    await fetchMyShifts(client, "emp-1", { from: new Date() }, true);
    expect(calls.find((c) => c.op === "in")).toBeUndefined();
  });

  it("turns a database error into a plain message", async () => {
    const { client } = fakeClient({ error: { code: "42501", message: "permission denied for table shifts" } });
    await expect(fetchMyShifts(client, "emp-1", { from: new Date() })).rejects.toThrow("Couldn't load your shifts.");
  });
});

describe("attendance actions", () => {
  it("returns a refusal for a late clock-in instead of throwing", async () => {
    const { client } = fakeClient({ error: { code: "P0001", message: "LATE_REASON_REQUIRED", details: "25" } });
    await expect(clockIn(client, { assignmentId: "a", requestId: "r", location: null })).resolves.toEqual({
      ok: false,
      refusal: { kind: "late_reason", minutes: 25 },
    });
  });

  it("returns NOTE_REQUIRED as a refusal naming the participants", async () => {
    const { client } = fakeClient({ error: { code: "P0001", message: "NOTE_REQUIRED", details: "p1,p2" } });
    await expect(clockOut(client, { assignmentId: "a", requestId: "r", completed: true, location: null })).resolves.toEqual({
      ok: false,
      refusal: { kind: "note_required", participantIds: ["p1", "p2"] },
    });
  });

  it("sends the request id and trims reasons", async () => {
    const { client, calls } = fakeClient({});
    await clockIn(client, { assignmentId: "a", requestId: "req-1", location: { lat: -38, lng: 145, accuracy_m: 12 }, lateReason: "  Bus late  " });
    expect(calls.find((c) => c.op === "rpc")!.args).toEqual([
      "clock_in",
      { p_assignment: "a", p_request_id: "req-1", p_location: { lat: -38, lng: 145, accuracy_m: 12 }, p_late_reason: "Bus late" },
    ]);
  });

  it("shows the database's own message for worker-facing errors", async () => {
    const { client } = fakeClient({ error: { code: "P0001", message: "You have already clocked out of this shift" } });
    await expect(clockOut(client, { assignmentId: "a", requestId: "r", completed: true, location: null })).rejects.toThrow("You have already clocked out of this shift");
  });

  it("treats an unreadable requirements answer as unknown (clock_out still enforces the rule)", async () => {
    expect(await fetchClockOutRequirements(fakeClient({ data: { note_required: "yes" } }).client, "a")).toBeNull();
    expect(await fetchClockOutRequirements(fakeClient({ error: { code: "PGRST202", message: "not found" } }).client, "a")).toBeNull();
  });

  it("declines with a reason", async () => {
    const { client, calls } = fakeClient({});
    await respondToOffer(client, "a", false, " Can't make it ");
    expect(calls.find((c) => c.op === "rpc")!.args).toEqual(["respond_to_shift_offer", { p_assignment: "a", p_accept: false, p_reason: "Can't make it" }]);
  });
});

describe("friendly", () => {
  it("never shows technical errors", () => {
    expect(friendly({ code: "42P01", message: "relation does not exist" }, "Fallback.")).toBe("Fallback.");
    expect(friendly({ message: "Network request failed" }, "Fallback.")).toMatch(/offline/);
    expect(friendly({ code: "P0001", message: "SOME_CODE" }, "Fallback.")).toBe("Fallback.");
  });
});
