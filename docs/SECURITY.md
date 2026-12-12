# Security (mobile)

This app follows the CareRoster standard in the web repository
(`SECURITY-PROMPT.md`, `docs/SECURITY.md`). It adds no new trust: every rule
is enforced by Postgres (RLS, function checks, `pre_request_check`), and the
app is one more client of it.

| Control | How the app meets it |
|---|---|
| No privileged secrets | Only the Supabase URL and publishable key ship. `env.ts` refuses a secret key; ESLint blocks reading `*SECRET*`/`*SERVICE_ROLE*` env vars; CI fails if a secret-looking value is in the bundle; gitleaks scans history. |
| Session storage | Supabase session in the iOS Keychain / Android Keystore via SecureStore, chunked, `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY` (not synced, not restored to another phone). Android `allowBackup: false`. |
| Tenant isolation | The app never sends an organisation ID the server trusts; data is filtered by RLS for the signed-in user. Switching organisation clears all cached query data first. |
| Permission-aware navigation | Tabs come from `my_access` permissions (validated with Zod; unreadable rows are dropped, never guessed). This is display only; the database refuses anything the role can't do. |
| Second factor and passkeys | Same decision as the web app (`assuranceStep`). TOTP verification works now; passkey verification uses Supabase's own WebAuthn MFA check (see PASSKEY_SPIKE.md). No local "verified" flag exists. |
| Session expiry | A server-side sign-out or a revoked refresh token returns the app to sign-in with "Your session ended". Tokens refresh only in the foreground. |
| Sign-out | `signOut({ scope: "local" })` ends this session on the server and deletes the stored session; cached data is cleared. |
| Deep links | Parsed into a fixed set of actions; tokens only go to Supabase or the database to verify; `next` paths are allow-listed; each link token is submitted once. |
| Logging | `lib/logger.ts` redacts JWTs, keys, emails, UUIDs, phone and NDIS-like numbers and credential query parameters. Participant or note content is never logged. |
| Error monitoring | Sentry only when a DSN is set; no user, IP, screenshots, headers or bodies; messages pass the same redaction. |
| Input validation | Zod schemas from `@careroster/contracts` on every form; the database validates again. |
| Production separation | Build and start-up guards (ENVIRONMENTS.md). |
| Dependencies | `npm audit --audit-level=high` in CI; Dependabot weekly; CodeQL. |

## Known gaps (tracked)
- Sign-in rate limits: the web app limits attempts per IP and email in its server actions; the mobile app calls Supabase Auth directly, so only Supabase's built-in limits apply. Planned: route password-reset and sign-in help through `/api/mobile/*` on the web app (Phase 0 report).
- App lock (biometric unlock after inactivity) arrives with passkeys in Phase 5; it will never raise the session's assurance.
- `npm audit` (12 Dec 2026): 0 high or critical; 28 moderate, all from a few root causes listed in the Phase 1 report. CI fails on high or critical.
