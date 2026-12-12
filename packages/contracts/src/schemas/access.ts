import { z } from "zod";
import { Constants } from "../generated/database.types";

/**
 * One row of `public.my_access()`: the signed-in person's role, permissions
 * and location scope in one active organisation. Validated at runtime because
 * it crosses the network.
 */
export const accessRowSchema = z.object({
  organisation_id: z.uuid(),
  role_id: z.uuid(),
  role_name: z.string(),
  base_role: z.enum(Constants.public.Enums.org_role),
  system_key: z.string().nullable(),
  location_ids: z.array(z.uuid()).nullable(),
  permissions: z.array(z.string()),
});
export type AccessRow = z.infer<typeof accessRowSchema>;

/** `public.my_security_status()` (jsonb). Same shape the web app reads. */
export const securityStatusSchema = z.object({
  has_passkey: z.boolean(),
  passkeys: z.number().int().nonnegative(),
  has_totp: z.boolean(),
  session_aal: z.string(),
  session_passkey_at: z.string().nullable(),
  deadline: z.string().nullable(),
  privileged_deadline: z.string().nullable(),
  required_now: z.boolean(),
  step_up_minutes: z.number().int(),
  step_up_required: z.boolean(),
});
export type SecurityStatus = z.infer<typeof securityStatusSchema>;
