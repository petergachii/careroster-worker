# Architecture (Phases 1–2)

```
apps/worker (Expo) ──supabase-js, worker's session, publishable key──▶ Supabase (Auth, PostgREST + RLS, Storage, Realtime)
        │                                                                   ▲
        └── @careroster/contracts (types, permissions, schemas) ◀── generated from the careroster migrations
```

- **Routing (Expo Router):** the root layout reads the session state and exposes only the matching group with `Stack.Protected`: `(auth)` when signed out, `verify` for the second step, `blocked` for no access / passkey set-up / errors, and `(tabs)`, `settings`, `dev` when ready. Link landings (`auth/confirm`, `invite/[token]`) are always reachable.
- **Session state machine** (`features/session/SessionProvider.tsx`): loading → signedOut | verify | passkeySetup | noAccess | error | ready. It is re-evaluated on sign-in, second-step verification and user updates; a sign-out the worker didn't ask for is reported as an expired session.
- **Data:** TanStack Query, cleared on sign-out and organisation switch. Query keys start with `["org", organisationId, "user", userId]`, so cached shifts never cross organisations or accounts.
- **Shifts (Phase 2, `features/shifts`):** `model.ts` is pure logic (grouping, time zone, calendar, which attendance step applies); `api.ts` holds every read and write, each one a table read under RLS or a single database function, mirroring the web worker pages; `hooks.ts` wraps them in queries; `components/` holds the panels. Routes: `(tabs)/shifts`, `shift/[id]`, `participant/[id]`, all behind the `ready` guard. The app shows prompts early (late/early reason, note required) but the database makes every decision; a coded refusal (`LATE_REASON_REQUIRED`, `EARLY_REASON_REQUIRED`, `NOTE_REQUIRED`) is turned into the matching prompt by `attendanceRefusal` in contracts.
- **Location:** `expo-location`, foreground only, one reading per clock action, only when the organisation enables it and the worker ticks the box.
- **Theme:** `ThemeProvider` resolves the saved choice against the phone's setting and exposes semantic tokens.
- **Why Supabase directly:** the worker features already exist as RLS-protected tables and functions (Phase 0 report), so no API layer is added. Logic that lives only in Next.js server actions (sign-in rate limits, document byte checks, AI notes) moves behind small `/api/mobile/*` routes on the web app when a phase needs it.
- **Docker:** used for the local Supabase stack (development and CI). The app itself is built natively with EAS, never containerised. No Kubernetes.
