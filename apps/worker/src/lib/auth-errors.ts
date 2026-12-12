/**
 * Plain-language messages for authentication failures, matching the web
 * app's wording. Unknown email and wrong password get the same message so the
 * app never reveals which accounts exist.
 */
type ErrLike = { code?: string; status?: number; message?: string; name?: string } | null | undefined;

export function signInErrorMessage(error: ErrLike): string {
  const code = error?.code ?? "";
  if (code === "email_not_confirmed") return "Please confirm your email address first — check your inbox.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit" || error?.status === 429)
    return "Too many attempts. Wait a few minutes and try again.";
  if (isNetworkError(error)) return "You're offline or CareRoster can't be reached. Check your connection and try again.";
  return "Email or password is incorrect.";
}

export function resetErrorMessage(error: ErrLike): string {
  const code = error?.code ?? "";
  if (code === "weak_password") return "Choose a stronger password.";
  if (code === "same_password") return "Choose a password you haven't used for CareRoster before.";
  if (isNetworkError(error)) return "You're offline or CareRoster can't be reached. Check your connection and try again.";
  return "We couldn't update your password. Request a new reset link and try again.";
}

export function linkErrorMessage(): string {
  return "This link has expired or has already been used. Request a new one.";
}

export function mfaErrorMessage(error: ErrLike): string {
  const code = error?.code ?? "";
  if (code === "mfa_verification_failed" || code === "mfa_verification_rejected") return "That code isn't right. Check your authenticator app and try again.";
  if (code === "mfa_challenge_expired") return "That code has expired. Enter the new one from your authenticator app.";
  if (isNetworkError(error)) return "You're offline or CareRoster can't be reached. Check your connection and try again.";
  return "We couldn't verify that. Try again.";
}

export function isNetworkError(error: ErrLike): boolean {
  const text = `${error?.name ?? ""} ${error?.message ?? ""}`;
  return /network request failed|failed to fetch|AuthRetryableFetchError|timeout/i.test(text);
}

/** Session ended by the server (refresh token revoked, expired, or user removed). */
export function isSessionGone(error: ErrLike): boolean {
  return /refresh_token_not_found|refresh_token_already_used|session_not_found|session_expired|user_not_found/.test(error?.code ?? "");
}
