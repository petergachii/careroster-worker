# Testing

| Suite | Runner | Covers |
|---|---|---|
| `packages/contracts/test` | Vitest | Attendance refusal codes; clock-out requirements schema; exception kinds and checklist statuses match the database; worker may request but not approve a clock-out exception; generated types present; enum arrays; 31 permission keys; RPC allow-list exists in the schema and excludes manager functions; auth schemas; access and security schemas; assurance error codes |
| `apps/worker/test/theme.test.tsx` | Jest + RNTL | Every palette hex matches its OKLCH source; WCAG contrast for every text pairing in both themes; System/Light/Dark resolution; switching; persistence across restart; corrupted saved value |
| `apps/worker/test/session.test.tsx` | Jest + RNTL | Restore with and without a stored session; second step required; passkey set-up after deadline; expired session; server-side sign-out; sign-out; organisation restore and switch; invalid access rows; non-worker role; suspended organisation; tab permissions; assurance routing |
| `apps/worker/test/navigation.test.tsx` | Expo Router testing library | Signed-out redirect to sign-in from any link; five tabs for a worker; hidden tabs by permission; Profile → Settings → Appearance with saved choice; developer tools unreachable signed out |
| `apps/worker/test/secure-storage.test.ts` | Jest | Chunked round trip; shrink; removal; half-written value; device-only option; key sanitising |
| `apps/worker/test/logger-env.test.ts` | Jest | Redaction; environment guards (production data, secret key) |
| `apps/worker/test/deep-links.test.ts` | Jest | Recovery, PKCE and invitation links; unsafe `next`; malformed tokens |
| `apps/worker/test/shifts-model.test.ts` | Jest | Melbourne time zone and overnight shifts; grouping into offers/today/upcoming/completed; next shift; clock-in window, late and early thresholds, missed shifts; checklist window; Monday-first calendar |
| `apps/worker/test/shifts-api.test.ts` | Jest | Shift query filters (own allocations, no drafts, history only when asked); mapping; coded refusals returned not thrown; request ids and trimmed reasons; plain error messages; unreadable requirements ignored |
| `apps/worker/test/attendance-panel.test.tsx` | Jest + RNTL | Same request id on retry; late reason required; location only with organisation setting and consent; completion answer required; note-required prompt and exception request; missed shift |
| `apps/worker/test/passkey.test.ts` | Jest | base64url; option conversion; relying-party mismatch; credential pass-through; session evidence; messages |

Native modules (SecureStore, SQLite, passkeys, Sentry) and Supabase are
replaced with in-memory test doubles (`jest.setup.ts`, `test/supabase-mock.ts`);
nothing contacts a server.

The database side of Phase 2 (note before clock-out) is tested in the
careroster repository with PGlite: `tests/db/note-before-clock-out.test.ts`.

Not covered here: real devices (passkey spike), end-to-end flows on a running
app (Maestro, Phase 6), and the contracts drift check, which needs Docker and
runs in CI.

Run: `npm test` from the root.
