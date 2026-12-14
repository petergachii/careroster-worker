import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  ATTENDANCE_RULES,
  CHECKLIST_EXPLAIN_STATUSES,
  CHECKLIST_STATUSES,
  WORKER_EXCEPTION_KINDS,
  attendanceRefusal,
  clockOutRequirementsSchema,
  locationSchema,
  reasonSchema,
  ASSIGNMENT_STATUSES,
  CONTRACTS_VERSION,
  Constants,
  PERMISSIONS,
  WORKER_RPCS,
  accessRowSchema,
  assuranceError,
  can,
  forgotPasswordSchema,
  isWorkerRpc,
  resetPasswordSchema,
  securityStatusSchema,
  signInSchema,
  toPermissions,
  totpCodeSchema,
} from "../src";

const generated = readFileSync(join(__dirname, "../src/generated/database.types.ts"), "utf8");
const pkg = JSON.parse(readFileSync(join(__dirname, "../package.json"), "utf8")) as { version: string };

describe("generated database types", () => {
  it("come from the live schema, not a hand-written file", () => {
    expect(generated).toMatch(/__InternalSupabase/);
    expect(generated).toMatch(/my_access: \{/);
  });
  it("enum arrays are the generated constants", () => {
    expect(ASSIGNMENT_STATUSES).toBe(Constants.public.Enums.assignment_status);
    expect(ASSIGNMENT_STATUSES).toContain("accepted");
  });
});

describe("version", () => {
  it("exported version matches package.json", () => {
    expect(CONTRACTS_VERSION).toBe(pkg.version);
  });
});

describe("permissions", () => {
  it("has 31 unique keys", () => {
    expect(PERMISSIONS).toHaveLength(31);
    expect(new Set(PERMISSIONS).size).toBe(31);
  });
  it("drops unknown keys instead of trusting them", () => {
    expect(toPermissions(["shifts.respond", "made.up", "users.manage"])).toEqual(["shifts.respond", "users.manage"]);
    expect(toPermissions(null)).toEqual([]);
  });
  it("can() is false without a grant", () => {
    expect(can(["shifts.respond"], "shifts.respond")).toBe(true);
    expect(can(["shifts.respond"], "users.manage")).toBe(false);
    expect(can(null, "shifts.respond")).toBe(false);
  });
});

describe("worker RPC contract", () => {
  it("every listed function exists in the generated schema", () => {
    for (const name of WORKER_RPCS) expect(generated).toContain(`      ${name}: `);
  });
  it("excludes manager and platform functions", () => {
    for (const name of ["assign_worker", "create_role", "remove_employee", "platform_grant_role", "approve_progress_note"])
      expect(isWorkerRpc(name)).toBe(false);
    expect(isWorkerRpc("clock_in")).toBe(true);
  });
});

describe("auth schemas (same rules as the web app)", () => {
  it("normalises email and requires a password", () => {
    expect(signInSchema.parse({ email: "  Worker@Example.COM ", password: "x" })).toEqual({ email: "worker@example.com", password: "x" });
    expect(signInSchema.safeParse({ email: "nope", password: "" }).success).toBe(false);
    expect(forgotPasswordSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
  });
  it("enforces the password policy and matching confirmation", () => {
    expect(resetPasswordSchema.safeParse({ password: "short1", confirm: "short1" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "longenoughpw", confirm: "longenoughpw" }).success).toBe(false);
    const mismatch = resetPasswordSchema.safeParse({ password: "longenough1", confirm: "longenough2" });
    expect(mismatch.success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "longenough1", confirm: "longenough1" }).success).toBe(true);
  });
  it("accepts only six-digit codes", () => {
    expect(totpCodeSchema.safeParse({ code: " 123456 " }).success).toBe(true);
    expect(totpCodeSchema.safeParse({ code: "12345a" }).success).toBe(false);
  });
});

describe("access and security schemas", () => {
  const row = {
    organisation_id: "6f1c2a10-1d3b-4c5e-8f90-0a1b2c3d4e5f",
    role_id: "7a2d3b21-2e4c-4d6f-9a01-1b2c3d4e5f60",
    role_name: "Support worker",
    base_role: "support_worker",
    system_key: "support_worker",
    location_ids: null,
    permissions: ["shifts.respond"],
  };
  it("parses a my_access row and rejects an unknown base role", () => {
    expect(accessRowSchema.parse(row).base_role).toBe("support_worker");
    expect(accessRowSchema.safeParse({ ...row, base_role: "owner" }).success).toBe(false);
  });
  it("parses my_security_status", () => {
    const s = securityStatusSchema.parse({
      has_passkey: false, passkeys: 0, has_totp: true, session_aal: "aal1", session_passkey_at: null,
      deadline: null, privileged_deadline: null, required_now: false, step_up_minutes: 15, step_up_required: false,
    });
    expect(s.has_totp).toBe(true);
  });
  it("recognises the database's passkey error codes", () => {
    expect(assuranceError({ code: "PASSKEY_REQUIRED" })).toBe("PASSKEY_REQUIRED");
    expect(assuranceError({ code: "42501" })).toBeNull();
    expect(assuranceError(null)).toBeNull();
  });
});

describe("attendance contract (Phase 2)", () => {
  it("maps the database's coded refusals and ignores everything else", () => {
    expect(attendanceRefusal({ message: "LATE_REASON_REQUIRED", details: "17" })).toEqual({ kind: "late_reason", minutes: 17 });
    expect(attendanceRefusal({ message: "EARLY_REASON_REQUIRED", details: "42" })).toEqual({ kind: "early_reason", minutes: 42 });
    const a = "11111111-1111-4111-8111-111111111111";
    const b = "22222222-2222-4222-8222-222222222222";
    expect(attendanceRefusal({ message: "NOTE_REQUIRED", details: `${a},${b}` })).toEqual({ kind: "note_required", participantIds: [a, b] });
    expect(attendanceRefusal({ message: "NOTE_REQUIRED", details: null })).toEqual({ kind: "note_required", participantIds: [] });
    expect(attendanceRefusal({ message: "Clock in before clocking out" })).toBeNull();
    expect(attendanceRefusal(null)).toBeNull();
  });

  it("validates my_clock_out_requirements()", () => {
    const ok = { note_required: true, missing_participant_ids: ["11111111-1111-4111-8111-111111111111"], exception: "pending", can_clock_out: false };
    expect(clockOutRequirementsSchema.parse(ok)).toEqual(ok);
    expect(clockOutRequirementsSchema.safeParse({ ...ok, exception: "maybe" }).success).toBe(false);
    expect(clockOutRequirementsSchema.safeParse({ ...ok, missing_participant_ids: ["nope"] }).success).toBe(false);
  });

  it("matches the database for exception kinds, checklist statuses and reasons", () => {
    for (const k of WORKER_EXCEPTION_KINDS) expect(Constants.public.Enums.attendance_exception_kind).toContain(k);
    expect(Constants.public.Enums.attendance_exception_kind).toContain("missing_progress_note");
    for (const s of CHECKLIST_EXPLAIN_STATUSES) expect(CHECKLIST_STATUSES).toContain(s);
    expect(reasonSchema.safeParse("  ab ").success).toBe(false);
    expect(reasonSchema.safeParse("Bus late").success).toBe(true);
    expect(locationSchema.safeParse({ lat: 91, lng: 0 }).success).toBe(false);
    expect(ATTENDANCE_RULES).toMatchObject({ clockInOpensMinutes: 60, lateGraceMinutes: 10, earlyGraceMinutes: 10 });
  });

  it("allows the worker the clock-out note functions but not the coordinator's approval", () => {
    expect(isWorkerRpc("my_clock_out_requirements")).toBe(true);
    expect(isWorkerRpc("request_clock_out_note_exception")).toBe(true);
    expect(isWorkerRpc("approve_clock_out_note_exception")).toBe(false);
    expect(isWorkerRpc("set_clock_out_note_required")).toBe(false);
  });
});
