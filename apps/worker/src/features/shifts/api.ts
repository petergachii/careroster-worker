import type { SupabaseClient } from "@supabase/supabase-js";
import {
  attendanceRefusal,
  clockOutRequirementsSchema,
  type AttendanceLocation,
  type AttendanceRefusal,
  type ChecklistStatus,
  type ClockOutRequirements,
  type Database,
  type WorkerExceptionKind,
} from "@careroster/contracts";
import type { Attendance, MyShift, ParticipantName } from "./model";
import { participantName } from "./model";

/**
 * Reads and writes for shifts, attendance and checklists. Every query runs as
 * the signed-in worker, so Row Level Security decides what comes back: other
 * workers' allocations never do, participant details only inside the allowed
 * window, and sensitive details only once the worker is assigned or accepted.
 * The queries mirror the web worker pages (careroster src/app/(app)/my-shifts).
 */
type Client = SupabaseClient<Database>;
type One<T> = T | T[] | null;
const first = <T>(v: One<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v) ?? null;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}
function fail(error: { message?: string; code?: string } | null, fallback: string): never {
  throw new ApiError(friendly(error, fallback), error?.code);
}

/** Database messages raised for the worker are written for people; anything technical gets the fallback. */
export function friendly(error: { message?: string; code?: string } | null | undefined, fallback: string): string {
  const msg = error?.message ?? "";
  if (/network request failed|failed to fetch|timeout/i.test(msg)) return "You're offline or CareRoster can't be reached. Check your connection and try again.";
  if (error?.code === "P0001" || error?.code === "P0002" || error?.code === "22023") return msg.replace(/^[A-Z_]+$/, fallback);
  return fallback;
}

export type OrgSettings = { timezone: string; phone: string | null; locationEnabled: boolean; noteBeforeClockOut: boolean };

export async function fetchOrgSettings(client: Client, organisationId: string): Promise<OrgSettings> {
  const { data, error } = await client
    .from("organisations")
    .select("timezone, phone, attendance_location_enabled, require_note_before_clock_out")
    .eq("id", organisationId)
    .single();
  if (error || !data) fail(error, "Couldn't load your organisation.");
  return {
    timezone: data.timezone || "Australia/Melbourne",
    phone: data.phone,
    locationEnabled: Boolean(data.attendance_location_enabled),
    noteBeforeClockOut: Boolean(data.require_note_before_clock_out),
  };
}

/** The worker's employee record in this organisation, or null if their login isn't linked to one. */
export async function fetchMyEmployeeId(client: Client, organisationId: string, userId: string): Promise<string | null> {
  const { data, error } = await client.from("employees").select("id").eq("organisation_id", organisationId).eq("user_id", userId).maybeSingle();
  if (error) fail(error, "Couldn't load your shifts.");
  return data?.id ?? null;
}

type ShiftRow = {
  id: string;
  status: string;
  shifts: {
    id: string;
    title: string;
    category: string;
    status: string;
    starts_at: string;
    ends_at: string;
    location_name: string | null;
    suburb: string | null;
    shift_participants: { participants: One<ParticipantName> }[];
  };
};

/** Allocations whose shifts overlap [from, to). History (declined/cancelled) only when asked. */
export async function fetchMyShifts(
  client: Client,
  employeeId: string,
  range: { from: Date; to?: Date },
  includeHistory = false,
): Promise<MyShift[]> {
  let q = client
    .from("shift_assignments")
    .select(
      "id, status, shifts!inner(id, title, category, status, starts_at, ends_at, location_name, suburb, shift_participants(participants(first_name, last_name, preferred_name)))",
    )
    .eq("employee_id", employeeId)
    .gt("shifts.ends_at", range.from.toISOString())
    .neq("shifts.status", "draft");
  if (range.to) q = q.lt("shifts.starts_at", range.to.toISOString());
  if (!includeHistory) q = q.in("status", ["offered", "assigned", "accepted"]);
  const { data, error } = await q;
  if (error) fail(error, "Couldn't load your shifts.");
  return ((data ?? []) as unknown as ShiftRow[]).map((a) => ({
    assignmentId: a.id,
    assignmentStatus: a.status,
    shiftId: a.shifts.id,
    title: a.shifts.title,
    category: a.shifts.category,
    shiftStatus: a.shifts.status,
    startsAt: a.shifts.starts_at,
    endsAt: a.shifts.ends_at,
    location: a.shifts.location_name,
    suburb: a.shifts.suburb,
    participants: a.shifts.shift_participants
      .map((p) => first(p.participants))
      .filter((p): p is ParticipantName => Boolean(p))
      .map(participantName),
  }));
}

export type ShiftParticipant = ParticipantName & { id: string; phone: string | null; preferred_communication: string | null };
export type ParticipantAlert = { id: string; participant_id: string; severity: "info" | "warning" | "critical" | (string & {}); title: string; body: string | null };

export type ShiftDetail = {
  shiftId: string;
  title: string;
  category: string;
  status: string;
  startsAt: string;
  endsAt: string;
  description: string | null;
  locationName: string | null;
  address: string;
  supportType: { name: string; workerInstructions: string | null; requiresChecklist: boolean } | null;
  contactPhone: string | null;
  assignment: { id: string; status: string };
  attendance: Attendance;
  participants: ShiftParticipant[];
  alerts: ParticipantAlert[];
};

export async function fetchShiftDetail(client: Client, shiftId: string, employeeId: string, org: OrgSettings): Promise<ShiftDetail | null> {
  const [s, mine] = await Promise.all([
    client
      .from("shifts")
      .select(
        "id, title, category, status, starts_at, ends_at, description, location_name, address_line1, suburb, state, postcode, contact_user_id, support_types(name, worker_instructions, requires_checklist), service_locations(name, phone)",
      )
      .eq("id", shiftId)
      .maybeSingle(),
    client.from("shift_assignments").select("id, status").eq("shift_id", shiftId).eq("employee_id", employeeId).maybeSingle(),
  ]);
  if (s.error) fail(s.error, "Couldn't load this shift.");
  if (mine.error) fail(mine.error, "Couldn't load this shift.");
  if (!s.data || !mine.data) return null;
  const shift = s.data as unknown as {
    id: string; title: string; category: string; status: string; starts_at: string; ends_at: string; description: string | null;
    location_name: string | null; address_line1: string | null; suburb: string | null; state: string | null; postcode: string | null;
    contact_user_id: string | null;
    support_types: One<{ name: string; worker_instructions: string | null; requires_checklist: boolean }>;
    service_locations: One<{ name: string; phone: string | null }>;
  };

  const [sp, contact, attendance] = await Promise.all([
    client.from("shift_participants").select("participants(id, first_name, last_name, preferred_name, phone, preferred_communication)").eq("shift_id", shiftId),
    shift.contact_user_id
      ? client.from("user_profiles").select("phone").eq("id", shift.contact_user_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    client.from("shift_attendance").select("clock_in_at, clock_out_at, worked_minutes, shift_completed, incomplete_tasks").eq("assignment_id", mine.data.id).maybeSingle(),
  ]);
  if (sp.error) fail(sp.error, "Couldn't load this shift.");
  const participants = ((sp.data ?? []) as unknown as { participants: One<ShiftParticipant> }[])
    .map((r) => first(r.participants))
    .filter((p): p is ShiftParticipant => Boolean(p));

  // Alerts are readable only once the worker is assigned or accepted (RLS); before that this returns none.
  const ids = participants.map((p) => p.id);
  const alerts = ids.length
    ? await client.from("participant_alerts").select("id, participant_id, severity, title, body").in("participant_id", ids).eq("active", true)
    : { data: [], error: null };

  const st = first(shift.support_types);
  const loc = first(shift.service_locations);
  return {
    shiftId: shift.id,
    title: shift.title,
    category: shift.category,
    status: shift.status,
    startsAt: shift.starts_at,
    endsAt: shift.ends_at,
    description: shift.description,
    locationName: shift.location_name,
    address: [shift.address_line1, [shift.suburb, shift.state, shift.postcode].filter(Boolean).join(" ")].filter(Boolean).join(", "),
    supportType: st ? { name: st.name, workerInstructions: st.worker_instructions, requiresChecklist: st.requires_checklist } : null,
    contactPhone: (contact.data as { phone: string | null } | null)?.phone || loc?.phone || org.phone || null,
    assignment: mine.data,
    attendance: (attendance.data ?? null) as Attendance,
    participants,
    alerts: (alerts.data ?? []) as ParticipantAlert[],
  };
}

export type ParticipantProfile = {
  participant: ShiftParticipant;
  info: {
    important_support_info: string | null;
    support_requirements: string | null;
    risk_information: string | null;
    worker_instructions: string | null;
    communication_preferences: string | null;
    support_preferences: string | null;
  } | null;
  contacts: { full_name: string; relationship: string | null; phone: string | null; is_primary: boolean }[];
  alerts: ParticipantAlert[];
  goals: { id: string; goal: string; details: string | null }[];
};

/** A participant's profile as the worker may see it. Sections RLS withholds come back empty. */
export async function fetchParticipantProfile(client: Client, participantId: string): Promise<ParticipantProfile | null> {
  const [p, info, contacts, alerts, goals] = await Promise.all([
    client.from("participants").select("id, first_name, last_name, preferred_name, phone, preferred_communication").eq("id", participantId).maybeSingle(),
    client
      .from("participant_sensitive_info")
      .select("important_support_info, support_requirements, risk_information, worker_instructions, communication_preferences, support_preferences")
      .eq("participant_id", participantId)
      .maybeSingle(),
    client.from("participant_contacts").select("full_name, relationship, phone, is_primary").eq("participant_id", participantId).order("is_primary", { ascending: false }),
    client.from("participant_alerts").select("id, participant_id, severity, title, body").eq("participant_id", participantId).eq("active", true),
    client.from("participant_goals").select("id, goal, details").eq("participant_id", participantId).eq("status", "active"),
  ]);
  if (p.error) fail(p.error, "Couldn't load this participant.");
  if (!p.data) return null;
  return {
    participant: p.data as ShiftParticipant,
    info: (info.data ?? null) as ParticipantProfile["info"],
    contacts: (contacts.data ?? []) as ParticipantProfile["contacts"],
    alerts: (alerts.data ?? []) as ParticipantAlert[],
    goals: (goals.data ?? []) as ParticipantProfile["goals"],
  };
}

export type ChecklistItem = {
  id: string;
  label: string;
  guidance: string | null;
  requiresExplanation: boolean;
  response: { status: ChecklistStatus; explanation: string | null; observation: string | null } | null;
};
export type Checklist = { id: string; name: string; items: ChecklistItem[] };

export async function fetchChecklists(client: Client, shiftId: string): Promise<Checklist[]> {
  const { data, error } = await client
    .from("shift_checklists")
    .select("id, name, created_at, shift_checklist_items(id, position, label, guidance, requires_explanation, checklist_responses(status, explanation, observation))")
    .eq("shift_id", shiftId)
    .order("created_at");
  if (error) fail(error, "Couldn't load the checklist.");
  type R = { status: ChecklistStatus; explanation: string | null; observation: string | null };
  type I = { id: string; position: number; label: string; guidance: string | null; requires_explanation: boolean; checklist_responses: R[] | R | null };
  return ((data ?? []) as unknown as { id: string; name: string; shift_checklist_items: I[] }[]).map((c) => ({
    id: c.id,
    name: c.name,
    items: [...c.shift_checklist_items]
      .sort((a, b) => a.position - b.position)
      .map((i) => ({
        id: i.id,
        label: i.label,
        guidance: i.guidance,
        requiresExplanation: i.requires_explanation,
        response: ([i.checklist_responses].flat().filter(Boolean)[0] as R | undefined) ?? null,
      })),
  }));
}

// ---------- Actions (each is one database function; the database decides) ----------

export async function respondToOffer(client: Client, assignmentId: string, accept: boolean, reason?: string) {
  const { error } = await client.rpc("respond_to_shift_offer", { p_assignment: assignmentId, p_accept: accept, p_reason: reason?.trim() || undefined });
  if (error) fail(error, accept ? "Couldn't accept the shift." : "Couldn't decline the shift.");
}

export type ClockResult = { ok: true } | { ok: false; refusal: AttendanceRefusal };

export async function clockIn(
  client: Client,
  input: { assignmentId: string; requestId: string; location: AttendanceLocation | null; lateReason?: string },
): Promise<ClockResult> {
  const { error } = await client.rpc("clock_in", {
    p_assignment: input.assignmentId,
    p_request_id: input.requestId,
    p_location: input.location ?? undefined,
    p_late_reason: input.lateReason?.trim().slice(0, 500) || undefined,
  });
  const refusal = attendanceRefusal(error);
  if (refusal) return { ok: false, refusal };
  if (error) fail(error, "Couldn't clock in. Check your connection and try again.");
  return { ok: true };
}

export async function clockOut(
  client: Client,
  input: { assignmentId: string; requestId: string; completed: boolean; incompleteTasks?: string; earlyReason?: string; location: AttendanceLocation | null },
): Promise<ClockResult> {
  const { error } = await client.rpc("clock_out", {
    p_assignment: input.assignmentId,
    p_request_id: input.requestId,
    p_completed: input.completed,
    p_incomplete_tasks: input.incompleteTasks?.trim().slice(0, 2000) || undefined,
    p_early_reason: input.earlyReason?.trim().slice(0, 500) || undefined,
    p_location: input.location ?? undefined,
  });
  const refusal = attendanceRefusal(error);
  if (refusal) return { ok: false, refusal };
  if (error) fail(error, "Couldn't clock out. Check your connection and try again.");
  return { ok: true };
}

export async function fetchClockOutRequirements(client: Client, assignmentId: string): Promise<ClockOutRequirements | null> {
  const { data, error } = await client.rpc("my_clock_out_requirements", { p_assignment: assignmentId });
  if (error) return null; // older backend or not allowed: the clock_out call still enforces the rule
  const parsed = clockOutRequirementsSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export async function requestNoteException(client: Client, assignmentId: string, reason: string) {
  const { error } = await client.rpc("request_clock_out_note_exception", { p_assignment: assignmentId, p_reason: reason.trim().slice(0, 1000) });
  if (error) fail(error, "Couldn't send the request. Please call your coordinator.");
}

export async function reportProblem(client: Client, input: { shiftId: string; assignmentId: string; kind: WorkerExceptionKind; reason: string }) {
  const { error } = await client.rpc("record_attendance_exception", {
    p_shift: input.shiftId,
    p_assignment: input.assignmentId,
    p_kind: input.kind,
    p_reason: input.reason.trim().slice(0, 1000),
  });
  if (error) fail(error, "Couldn't send the report. Please call your coordinator.");
}

export async function startChecklists(client: Client, shiftId: string) {
  const { error } = await client.rpc("start_shift_checklists", { p_shift: shiftId });
  if (error) fail(error, "Couldn't start the checklist.");
}

export async function saveChecklistResponse(
  client: Client,
  input: { itemId: string; status: ChecklistStatus; explanation?: string; observation?: string },
) {
  const { error } = await client.rpc("save_checklist_response", {
    p_item: input.itemId,
    p_status: input.status,
    p_explanation: input.explanation?.trim() || undefined,
    p_observation: input.observation?.trim() || undefined,
  });
  if (error) fail(error, "Couldn't save that answer.");
}
