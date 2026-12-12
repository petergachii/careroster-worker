/** Error codes raised by the database's passkey checks (`public.pre_request_check`). */
export const ASSURANCE_ERROR_CODES = ["PASSKEY_REQUIRED", "STEP_UP_REQUIRED"] as const;
export type AssuranceErrorCode = (typeof ASSURANCE_ERROR_CODES)[number];

export function assuranceError(error: { code?: string } | null | undefined): AssuranceErrorCode | null {
  const code = error?.code;
  return code === "PASSKEY_REQUIRED" || code === "STEP_UP_REQUIRED" ? code : null;
}
