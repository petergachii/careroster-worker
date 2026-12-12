/**
 * Reads the claims of the current access token for the spike's evidence
 * screen. Display only: the app never makes access decisions from these;
 * Supabase and Postgres verify the token's signature themselves.
 */
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64UrlDecode(input: string): string {
  const s = input.replace(/-/g, "+").replace(/_/g, "/");
  let bits = 0, value = 0, out = "";
  for (const ch of s) {
    if (ch === "=") break;
    const idx = B64.indexOf(ch);
    if (idx < 0) continue;
    value = (value << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out += String.fromCharCode((value >> bits) & 0xff);
    }
  }
  try {
    return decodeURIComponent(escape(out));
  } catch {
    return out;
  }
}

export type AmrEntry = { method: string; timestamp: number };
export type SessionEvidence = { aal: string | null; amr: AmrEntry[]; sessionId: string | null; expiresAt: number | null };

export function sessionEvidence(accessToken: string | null | undefined): SessionEvidence {
  const empty: SessionEvidence = { aal: null, amr: [], sessionId: null, expiresAt: null };
  const payload = accessToken?.split(".")[1];
  if (!payload) return empty;
  try {
    const c = JSON.parse(base64UrlDecode(payload)) as Record<string, unknown>;
    const amr = Array.isArray(c.amr)
      ? (c.amr as unknown[]).flatMap((e) =>
          e && typeof e === "object" && typeof (e as AmrEntry).method === "string" ? [{ method: (e as AmrEntry).method, timestamp: Number((e as AmrEntry).timestamp) }] : [],
        )
      : [];
    return {
      aal: typeof c.aal === "string" ? c.aal : null,
      amr,
      sessionId: typeof c.session_id === "string" ? c.session_id : null,
      expiresAt: typeof c.exp === "number" ? c.exp : null,
    };
  } catch {
    return empty;
  }
}

/** The pass condition the database applies (`private.session_passkey_at`). */
export function hasPasskeyAssurance(e: SessionEvidence): boolean {
  return e.aal === "aal2" && e.amr.some((a) => a.method === "mfa/webauthn" && Number.isFinite(a.timestamp));
}
