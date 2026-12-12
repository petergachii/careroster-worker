/**
 * Deep links the app accepts, parsed into a fixed set of actions. Anything
 * else is ignored. Nothing in a link is trusted: tokens are only handed to
 * Supabase or the database to verify, and `next` paths are allow-listed.
 *
 *   <scheme>://auth/confirm?token_hash=…&type=recovery|invite|signup|email|email_change
 *   <scheme>://auth/confirm?code=…              (PKCE, links requested from this device)
 *   <scheme>://invite/<token>                   (CareRoster staff invitation)
 *   https://<domain>/…                          (same paths, once universal links are set up)
 */
export type EmailOtpType = "recovery" | "invite" | "signup" | "email" | "email_change" | "magiclink";
const OTP_TYPES: readonly EmailOtpType[] = ["recovery", "invite", "signup", "email", "email_change", "magiclink"];

export type LinkAction =
  | { kind: "verify-otp"; tokenHash: string; type: EmailOtpType; next: AppPath }
  | { kind: "exchange-code"; code: string; next: AppPath }
  | { kind: "invitation"; token: string }
  | { kind: "error"; reason: "link_expired" }
  | { kind: "ignore" };

/** Screens a link may send someone to after it is verified. */
export const ALLOWED_NEXT = ["/", "/reset-password", "/profile"] as const;
export type AppPath = (typeof ALLOWED_NEXT)[number];

export function safeNext(next: string | null | undefined, fallback: AppPath = "/"): AppPath {
  return (ALLOWED_NEXT as readonly string[]).includes(next ?? "") ? (next as AppPath) : fallback;
}

const TOKEN = /^[A-Za-z0-9_-]{16,256}$/;
const HASH = /^[A-Za-z0-9_-]{8,512}$/;

/** `path` is the route path without scheme/host (as Expo Router gives it), `params` its query. */
export function parseLink(path: string, params: Record<string, string | string[] | undefined>): LinkAction {
  const p = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const clean = path.replace(/^\/+/, "").replace(/\/+$/, "");

  if (clean === "auth/confirm") {
    if (p("error") || p("error_code")) return { kind: "error", reason: "link_expired" };
    const tokenHash = p("token_hash");
    const type = p("type");
    if (tokenHash && type && HASH.test(tokenHash) && (OTP_TYPES as readonly string[]).includes(type)) {
      const fallback: AppPath = type === "recovery" ? "/reset-password" : "/";
      return { kind: "verify-otp", tokenHash, type: type as EmailOtpType, next: safeNext(p("next"), fallback) };
    }
    const code = p("code");
    if (code && HASH.test(code)) return { kind: "exchange-code", code, next: safeNext(p("next")) };
    return { kind: "error", reason: "link_expired" };
  }

  const invite = /^invite\/([^/]+)$/.exec(clean);
  if (invite?.[1] && TOKEN.test(invite[1])) return { kind: "invitation", token: invite[1] };

  return { kind: "ignore" };
}
