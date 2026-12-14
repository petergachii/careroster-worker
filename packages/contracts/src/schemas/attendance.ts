import { z } from "zod";
import type { Enum } from "../database";

/**
 * Attendance contract shared by the worker app. The database decides every
 * rule (clock_in / clock_out raise the codes below); these values only let the
 * app show the right prompt before the server is asked.
 */
export const ATTENDANCE_RULES = {
  /** Clock-in opens this many minutes before the shift starts (web: attendance-panel). */
  clockInOpensMinutes: 60,
  /** More than this many minutes late needs a reason (clock_in: LATE_REASON_REQUIRED). */
  lateGraceMinutes: 10,
  /** Finishing more than this many minutes early needs a reason (clock_out: EARLY_REASON_REQUIRED). */
  earlyGraceMinutes: 10,
  /** Progress notes open this many minutes before the start (web: my-shifts/[id]). */
  notesOpenMinutes: 15,
  /** Checklists stay open this long after clock-out (web: my-shifts/[id]). */
  checklistHoursAfterClockOut: 12,
} as const;

/** Problems a worker may report themselves (record_attendance_exception). */
export const WORKER_EXCEPTION_KINDS = [
  "participant_cancellation",
  "interrupted_shift",
  "emergency_termination",
  "worker_cancellation",
] as const satisfies readonly Enum<"attendance_exception_kind">[];
export type WorkerExceptionKind = (typeof WORKER_EXCEPTION_KINDS)[number];

export type ChecklistStatus = Enum<"checklist_status">;

/** Statuses that need an explanation when the item asks for one (save_checklist_response). */
export const CHECKLIST_EXPLAIN_STATUSES: readonly ChecklistStatus[] = [
  "not_completed",
  "participant_declined",
  "unable_to_complete",
];

/** One location reading, in the shape clock_in / clock_out accept. */
export const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  accuracy_m: z.number().min(0).max(100000).optional(),
});
export type AttendanceLocation = z.infer<typeof locationSchema>;

/** A reason the database will accept (it requires 3+ characters after trimming). */
export const reasonSchema = z.string().trim().min(3, "Add a few words.").max(1000);

/** my_clock_out_requirements() */
export const clockOutRequirementsSchema = z.object({
  note_required: z.boolean(),
  missing_participant_ids: z.array(z.uuid()),
  exception: z.enum(["none", "pending", "approved"]),
  can_clock_out: z.boolean(),
});
export type ClockOutRequirements = z.infer<typeof clockOutRequirementsSchema>;

export type AttendanceRefusal =
  | { kind: "late_reason"; minutes: number }
  | { kind: "early_reason"; minutes: number }
  | { kind: "note_required"; participantIds: string[] };

/**
 * Turns the coded refusals from clock_in / clock_out into something the app can
 * act on. Anything else is an ordinary error and returns null.
 */
export function attendanceRefusal(error: { message?: string; details?: string | null } | null | undefined): AttendanceRefusal | null {
  if (!error?.message) return null;
  const detail = String(error.details ?? "");
  switch (error.message) {
    case "LATE_REASON_REQUIRED":
      return { kind: "late_reason", minutes: Number.parseInt(detail, 10) || 0 };
    case "EARLY_REASON_REQUIRED":
      return { kind: "early_reason", minutes: Number.parseInt(detail, 10) || 0 };
    case "NOTE_REQUIRED":
      return { kind: "note_required", participantIds: detail.split(",").map((s) => s.trim()).filter(Boolean) };
    default:
      return null;
  }
}
