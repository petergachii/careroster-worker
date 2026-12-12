import type { SupabaseClient } from "@supabase/supabase-js";
import {
  accessRowSchema,
  securityStatusSchema,
  toPermissions,
  type Database,
  type Enum,
  type Permission,
  type SecurityStatus,
} from "@careroster/contracts";
import { log } from "@/lib/logger";

export type Membership = {
  organisationId: string;
  organisationName: string;
  baseRole: Enum<"org_role">;
  roleName: string;
  permissions: Permission[];
  /** null = every location in the organisation. */
  locationIds: string[] | null;
};

type Client = SupabaseClient<Database>;

/** The worker's active memberships with role and permissions, from `my_access()` (validated). */
export async function loadMemberships(client: Client): Promise<Membership[]> {
  const [access, orgs] = await Promise.all([
    client.rpc("my_access"),
    client.from("organisation_memberships").select("organisation_id, organisations(legal_name, trading_name)").eq("status", "active"),
  ]);
  if (access.error) throw access.error;
  if (orgs.error) throw orgs.error;

  const names = new Map<string, string>();
  for (const row of orgs.data ?? []) {
    const o = row.organisations as { legal_name: string; trading_name: string | null } | null;
    if (o) names.set(row.organisation_id, o.trading_name || o.legal_name);
  }

  const memberships: Membership[] = [];
  for (const raw of access.data ?? []) {
    const parsed = accessRowSchema.safeParse(raw);
    if (!parsed.success) {
      log.warn("access.row_invalid");
      continue; // never guess permissions from a row we can't read
    }
    const a = parsed.data;
    memberships.push({
      organisationId: a.organisation_id,
      organisationName: names.get(a.organisation_id) ?? "Organisation",
      baseRole: a.base_role,
      roleName: a.role_name,
      permissions: toPermissions(a.permissions),
      locationIds: a.location_ids,
    });
  }
  return memberships.sort((x, y) => x.organisationName.localeCompare(y.organisationName));
}

export async function loadSecurityStatus(client: Client): Promise<SecurityStatus | null> {
  const { data, error } = await client.rpc("my_security_status");
  if (error) throw error;
  const parsed = securityStatusSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export async function hasSuspendedOrganisations(client: Client): Promise<boolean> {
  const { data, error } = await client.rpc("my_suspended_organisations");
  if (error) return false;
  return (data ?? []).length > 0;
}

/** Picks the saved organisation if it's still active, otherwise the first one. */
export function chooseActive(memberships: Membership[], savedId: string | null): Membership | null {
  return memberships.find((m) => m.organisationId === savedId) ?? memberships[0] ?? null;
}

/** The tabs a membership may see. The database enforces access again on every request. */
export function visibleTabs(m: Membership | null) {
  const p = new Set(m?.permissions ?? []);
  return {
    home: true,
    shifts: p.has("shifts.respond"),
    availability: p.has("availability.manage_own"),
    notifications: true,
    profile: true,
  };
}

/** A membership the worker app can serve: it can act on its own shifts. */
export function isWorkerMembership(m: Membership) {
  return m.permissions.includes("shifts.respond");
}
