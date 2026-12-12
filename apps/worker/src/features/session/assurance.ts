import type { SecurityStatus } from "@careroster/contracts";

export type Aal = { currentLevel: string | null; nextLevel: string | null } | null;

export type AssuranceStep = "ok" | "verify" | "passkey-setup";

/**
 * Same decision as the web app's `routeForAssurance`: an account with a
 * second factor uses it at sign-in; after an organisation's passkey deadline
 * a session without a passkey must verify one, or set one up.
 */
export function assuranceStep(aal: Aal, status: SecurityStatus | null): AssuranceStep {
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") return "verify";
  if (status?.required_now) return status.has_passkey ? "verify" : "passkey-setup";
  return "ok";
}
