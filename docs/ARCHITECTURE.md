# Architecture (Phase 1)

```
apps/worker (Expo) ──supabase-js, worker's session, publishable key──▶ Supabase (Auth, PostgREST + RLS, Storage, Realtime)
        │                                                                   ▲
        └── @careroster/contracts (types, permissions, schemas) ◀── generated from the careroster migrations
```

- **Routing (Expo Router):** the root layout reads the session state and exposes only the matching group with `Stack.Protected`: `(auth)` when signed out, `verify` for the second step, `blocked` for no access / passkey set-up / errors, and `(tabs)`, `settings`, `dev` when ready. Link landings (`auth/confirm`, `invite/[token]`) are always reachable.
- **Session state machine** (`features/session/SessionProvider.tsx`): loading → signedOut | verify | passkeySetup | noAccess | error | ready. It is re-evaluated on sign-in, second-step verification and user updates; a sign-out the worker didn't ask for is reported as an expired session.
- **Data:** TanStack Query, cleared on sign-out and organisation switch. Phase 1 reads only session, access and security status.
- **Theme:** `ThemeProvider` resolves the saved choice against the phone's setting and exposes semantic tokens.
- **Why Supabase directly:** the worker features already exist as RLS-protected tables and functions (Phase 0 report), so no API layer is added. Logic that lives only in Next.js server actions (sign-in rate limits, document byte checks, AI notes) moves behind small `/api/mobile/*` routes on the web app when a phase needs it.
- **Docker:** used for the local Supabase stack (development and CI). The app itself is built natively with EAS, never containerised. No Kubernetes.
