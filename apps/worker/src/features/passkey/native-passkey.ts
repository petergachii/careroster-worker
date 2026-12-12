import { Passkey } from "react-native-passkey";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@careroster/contracts";
import { env } from "@/lib/env";
import { log } from "@/lib/logger";
import { asCredential, toNativeCreateRequest, toNativeGetRequest, type CreationOptionsIn, type RequestOptionsIn } from "./convert";

type Client = SupabaseClient<Database>;
export type PasskeyResult = { ok: true; factorId: string } | { ok: false; message: string; code?: string };

/** Plain messages for the native module's and Supabase's passkey errors. */
export function passkeyMessage(error: unknown): { message: string; code: string } {
  const e = (error ?? {}) as { error?: string; code?: string; message?: string; name?: string };
  const code = e.error ?? e.code ?? e.name ?? "Unknown";
  const text = `${code} ${e.message ?? ""}`;
  if (/UserCancelled|Aborted|cancel/i.test(text)) return { code, message: "The passkey request was cancelled. Try again when you're ready." };
  if (/NotSupported/i.test(text)) return { code, message: "This phone doesn't support passkeys. Update its software, or use your authenticator app." };
  if (/NoCredentials/i.test(text)) return { code, message: "This phone has no CareRoster passkey. Use another device or your authenticator app." };
  if (/BadConfiguration|rpId|origin|Relying party|associated domain/i.test(text))
    return { code, message: "Passkeys aren't set up for this version of the app. Use your authenticator app for now." };
  if (/CredentialAlreadyExists|previously_registered/i.test(text)) return { code, message: "This phone already has a CareRoster passkey." };
  if (/mfa_webauthn_(enroll|verify)_not_enabled/.test(text)) return { code, message: "Passkeys aren't switched on for CareRoster yet." };
  if (/challenge_expired|mfa_verification_failed|mfa_verification_rejected/.test(text)) return { code, message: "That passkey couldn't be verified. Try again." };
  if (/Timeout/i.test(text)) return { code, message: "The passkey request timed out. Try again." };
  return { code, message: "Something went wrong with the passkey. Try again." };
}

function requireRpId(): string {
  if (!env.passkeyRpId) throw Object.assign(new Error("No passkey domain configured"), { code: "BadConfiguration" });
  return env.passkeyRpId;
}

/** Signs in the second step with an existing passkey: aal2 with `mfa/webauthn`, issued by Supabase. */
export async function verifyWithNativePasskey(client: Client, factorId?: string): Promise<PasskeyResult> {
  try {
    const rpId = requireRpId();
    if (!Passkey.isSupported()) return { ok: false, ...passkeyMessage({ error: "NotSupported" }) };
    let id = factorId;
    if (!id) {
      const { data, error } = await client.auth.mfa.listFactors();
      if (error) throw error;
      id = data.all.find((f) => f.factor_type === "webauthn" && f.status === "verified")?.id;
      if (!id) return { ok: false, ...passkeyMessage({ error: "NoCredentials" }) };
    }
    const challenge = await client.auth.mfa.challenge({ factorId: id, webauthn: { rpId } });
    if (challenge.error) throw challenge.error;
    if (challenge.data.webauthn.type !== "request") throw new Error("Unexpected challenge type");
    const request = toNativeGetRequest(challenge.data.webauthn.credential_options.publicKey as unknown as RequestOptionsIn, rpId);
    const signed = await Passkey.get(request as Parameters<typeof Passkey.get>[0]);
    const verified = await client.auth.mfa.verify({
      factorId: id,
      challengeId: challenge.data.id,
      webauthn: { rpId, type: "request", credential_response: asCredential(signed) as never },
    });
    if (verified.error) throw verified.error;
    return { ok: true, factorId: id };
  } catch (error) {
    const m = passkeyMessage(error);
    log.warn(`passkey.verify_failed code=${m.code}`);
    return { ok: false, ...m };
  }
}

/** Registers a passkey on this phone as a WebAuthn MFA factor and verifies it straight away. */
export async function registerNativePasskey(client: Client, friendlyName: string): Promise<PasskeyResult> {
  try {
    const rpId = requireRpId();
    if (!Passkey.isSupported()) return { ok: false, ...passkeyMessage({ error: "NotSupported" }) };
    // A cancelled set-up leaves an unverified factor; clear those first, as the web app does.
    const factors = await client.auth.mfa.listFactors();
    for (const f of factors.data?.all ?? []) if (f.factor_type === "webauthn" && f.status !== "verified") await client.auth.mfa.unenroll({ factorId: f.id });

    const enrolled = await client.auth.mfa.enroll({ factorType: "webauthn", friendlyName });
    if (enrolled.error) throw enrolled.error;
    const factorId = enrolled.data.id;
    const challenge = await client.auth.mfa.challenge({ factorId, webauthn: { rpId } });
    if (challenge.error) throw challenge.error;
    if (challenge.data.webauthn.type !== "create") throw new Error("Unexpected challenge type");
    const request = toNativeCreateRequest(challenge.data.webauthn.credential_options.publicKey as unknown as CreationOptionsIn, rpId);
    const created = await Passkey.create(request as Parameters<typeof Passkey.create>[0]);
    const verified = await client.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      webauthn: { rpId, type: "create", credential_response: asCredential(created) as never },
    });
    if (verified.error) throw verified.error;
    return { ok: true, factorId };
  } catch (error) {
    const m = passkeyMessage(error);
    log.warn(`passkey.register_failed code=${m.code}`);
    return { ok: false, ...m };
  }
}
