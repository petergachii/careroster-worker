# Working in this repository

- This is the CareRoster Worker mobile app. The backend, schema and migrations live in `petergachii/careroster`; never add migrations or a second schema here.
- Read `docs/SECURITY.md` before touching authentication, storage, logging or environment configuration.
- Never add a Supabase secret or service-role key, or any credential, to code, config or EAS `EXPO_PUBLIC_*` variables.
- Authorisation is the database's job. The app may hide UI by permission (`@careroster/contracts`), never decide access.
- Database types are generated (`scripts/gen-types.sh`); never edit `packages/contracts/src/generated/*` by hand.
- Run `npm run typecheck && npm run lint && npm test` before declaring work done. Never report a test as passed unless it ran.
- Expo specifics: see `apps/worker/AGENTS.md` (use `npx expo install`, routes in `src/app`, native folders are generated).
