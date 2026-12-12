/**
 * Permission keys from the live `public.permissions` catalogue (31 keys, read
 * 12 Dec 2026). The database decides what is allowed (RLS and function checks);
 * apps use these keys only to hide what a role can't use.
 *
 * When a migration adds a key, add it here in the same release and bump the
 * package's minor version.
 */
export const PERMISSIONS = [
  "attendance.manage",
  "attendance.view_all",
  "audit.view",
  "availability.manage_own",
  "availability.view_all",
  "checklists.manage",
  "checklists.view_results",
  "data.import",
  "documents.configure",
  "documents.review",
  "documents.upload",
  "documents.view",
  "documents.view_restricted",
  "employees.manage",
  "employees.view",
  "houses.manage",
  "leave.approve",
  "notes.review",
  "notes.view_all",
  "organisation.update",
  "participants.manage",
  "participants.view",
  "participants.view_sensitive",
  "roles.manage",
  "settings.manage",
  "shifts.allocate",
  "shifts.manage",
  "shifts.override_conflicts",
  "shifts.respond",
  "shifts.view_all",
  "users.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const KNOWN = new Set<string>(PERMISSIONS);

export function isPermission(value: string): value is Permission {
  return KNOWN.has(value);
}

/** Keeps only keys this package knows; unknown keys from a newer database are ignored, never trusted. */
export function toPermissions(values: readonly string[] | null | undefined): Permission[] {
  return (values ?? []).filter(isPermission);
}

export function can(granted: readonly Permission[] | null | undefined, key: Permission): boolean {
  return !!granted && granted.includes(key);
}
