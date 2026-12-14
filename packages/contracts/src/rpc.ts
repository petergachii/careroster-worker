/**
 * API contract for the worker app: the database functions it may call.
 * Every one of them re-checks the caller in Postgres; this list stops the app
 * from growing calls to manager-only functions by accident, and is the
 * reviewed surface for each release.
 */
import type { Database } from "./generated/database.types";

type Fn = keyof Database["public"]["Functions"];

export const WORKER_RPCS = [
  // Session and security (Phase 1)
  "my_access",
  "my_security_status",
  "my_suspended_organisations",
  "my_invitations",
  "get_invitation",
  "accept_invitation",
  "accept_invitation_by_id",
  "record_account_security_event",
  // Shifts, attendance, checklists (Phase 2)
  "respond_to_shift_offer",
  "clock_in",
  "clock_out",
  "my_clock_out_requirements",
  "request_clock_out_note_exception",
  "record_attendance_exception",
  "start_shift_checklists",
  "save_checklist_response",
  // Notes (Phase 3)
  "save_progress_note",
  "submit_progress_note",
  "amend_progress_note",
  // Workforce (Phase 4)
  "mark_notifications_read",
  "update_my_contact_details",
  "create_employee_document",
  "submit_employee_document",
  "update_document_draft",
  "delete_document_draft",
  "document_compliance",
  "log_document_access",
] as const satisfies readonly Fn[];

export type WorkerRpc = (typeof WORKER_RPCS)[number];

export function isWorkerRpc(name: string): name is WorkerRpc {
  return (WORKER_RPCS as readonly string[]).includes(name);
}
