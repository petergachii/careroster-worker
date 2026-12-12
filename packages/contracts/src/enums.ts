/**
 * Enum values as runtime arrays, taken from the generated types so they can
 * never disagree with the database.
 */
import { Constants } from "./generated/database.types";

const E = Constants.public.Enums;

export const ASSIGNMENT_STATUSES = E.assignment_status;
export const SHIFT_STATUSES = E.shift_status;
export const NOTE_STATUSES = E.note_status;
export const NOTIFICATION_TYPES = E.notification_type;
export const ORG_ROLES = E.org_role;
export const MEMBERSHIP_STATUSES = E.membership_status;
export const ATTENDANCE_EXCEPTION_KINDS = E.attendance_exception_kind;
export const CHECKLIST_STATUSES = E.checklist_status;
export const DOCUMENT_STATUSES = E.document_status;
export const APPROVAL_STATUSES = E.approval_status;
