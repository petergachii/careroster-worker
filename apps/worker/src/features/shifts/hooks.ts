import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useActiveMembership, useSession } from "@/features/session/SessionProvider";
import * as api from "./api";

/**
 * Query hooks. Keys start with the organisation and user, so switching
 * organisation or account never shows another one's cached shifts.
 */
function useScope() {
  const { state } = useSession();
  const m = useActiveMembership();
  const userId = state.status === "ready" ? state.userId : null;
  return { orgId: m?.organisationId ?? null, userId };
}

export function useOrgSettings() {
  const { orgId } = useScope();
  return useQuery({
    queryKey: ["org", orgId, "settings"],
    queryFn: () => api.fetchOrgSettings(supabase, orgId!),
    enabled: Boolean(orgId),
    staleTime: 5 * 60_000,
  });
}

export function useEmployeeId() {
  const { orgId, userId } = useScope();
  return useQuery({
    queryKey: ["org", orgId, "user", userId, "employee"],
    queryFn: () => api.fetchMyEmployeeId(supabase, orgId!, userId!),
    enabled: Boolean(orgId && userId),
    staleTime: 10 * 60_000,
  });
}

/** Shifts in a range. `key` names the range so lists and calendar months cache separately. */
export function useMyShifts(key: string, range: { from: Date; to?: Date }, includeHistory = false) {
  const { orgId, userId } = useScope();
  const employee = useEmployeeId();
  const employeeId = employee.data ?? null;
  const q = useQuery({
    queryKey: ["org", orgId, "user", userId, "shifts", key, includeHistory],
    queryFn: () => api.fetchMyShifts(supabase, employeeId!, range, includeHistory),
    enabled: Boolean(employeeId),
  });
  return { ...q, notLinked: employee.isSuccess && !employeeId, isLoading: employee.isLoading || q.isLoading, employeeError: employee.error };
}

export function useShiftDetail(shiftId: string | undefined) {
  const { orgId, userId } = useScope();
  const employee = useEmployeeId();
  const org = useOrgSettings();
  return useQuery({
    queryKey: ["org", orgId, "user", userId, "shift", shiftId],
    queryFn: () => api.fetchShiftDetail(supabase, shiftId!, employee.data!, org.data!),
    enabled: Boolean(shiftId && employee.data && org.data),
  });
}

export function useChecklists(shiftId: string | undefined, enabled: boolean) {
  const { orgId, userId } = useScope();
  return useQuery({
    queryKey: ["org", orgId, "user", userId, "shift", shiftId, "checklists"],
    queryFn: () => api.fetchChecklists(supabase, shiftId!),
    enabled: Boolean(shiftId) && enabled,
  });
}

export function useClockOutRequirements(assignmentId: string | undefined, enabled: boolean) {
  const { orgId, userId } = useScope();
  return useQuery({
    queryKey: ["org", orgId, "user", userId, "clockOutRequirements", assignmentId],
    queryFn: () => api.fetchClockOutRequirements(supabase, assignmentId!),
    enabled: Boolean(assignmentId) && enabled,
    staleTime: 0,
  });
}

export function useParticipantProfile(participantId: string | undefined) {
  const { orgId, userId } = useScope();
  return useQuery({
    queryKey: ["org", orgId, "user", userId, "participant", participantId],
    queryFn: () => api.fetchParticipantProfile(supabase, participantId!),
    enabled: Boolean(participantId),
  });
}

/** Invalidates everything about shifts for this worker (after any change). */
export function useRefreshShifts() {
  const qc = useQueryClient();
  const { orgId, userId } = useScope();
  return useCallback(() => qc.invalidateQueries({ queryKey: ["org", orgId, "user", userId] }), [qc, orgId, userId]);
}

/** The current time, ticking every 30 seconds and when the app returns to the foreground. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const t = setInterval(tick, intervalMs);
    const sub = AppState.addEventListener("change", (s) => s === "active" && tick());
    return () => {
      clearInterval(t);
      sub.remove();
    };
  }, [intervalMs]);
  return now;
}
