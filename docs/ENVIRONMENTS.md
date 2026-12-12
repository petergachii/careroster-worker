# Environments

| | Development | Staging | Production |
|---|---|---|---|
| Supabase | Local stack in Docker (`supabase start`) | `careroster-staging` (`mgropyqhvelrckwjuglp`, Sydney, created 12 Dec 2026) | `careroster` (`ajcddpnprpfzmdvmrbmz`) |
| EAS profile | `development` | `preview` | `production` |
| `EXPO_PUBLIC_APP_ENV` | `development` | `staging` | `production` |
| App ID | `au.careroster.worker.dev` | `au.careroster.worker.preview` | `au.careroster.worker` |
| Deep-link scheme | `careroster-worker-dev` | `careroster-worker-preview` | `careroster-worker` |
| Banner | Purple "Development build · test data only" | Orange "Staging build" | none |

App IDs use a placeholder `au.careroster` prefix until confirmed; they can't change after the first store upload.

## Guards against using production data
- `app.config.ts` stops a build when a non-production profile has the production Supabase URL, and when the production profile has any other URL, or a `vercel.app` passkey domain.
- `src/lib/env.ts` checks the same at start-up and refuses a secret key in place of the publishable key.
- Each environment has its own scheme and Supabase redirect list, so an email link from one can't open another.

## Configuration per profile (EAS environment variables)
| Variable | Notes |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Project URL for that environment |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (`sb_publishable_…`), designed to ship in apps |
| `EXPO_PUBLIC_WEB_URL` | Web app address for "open on the web" links |
| `EXPO_PUBLIC_PASSKEY_RP_ID` | Passkey domain; empty until the domain is approved |
| `EXPO_PUBLIC_SENTRY_DSN` | Optional, per environment |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Build-time only, for source maps; `SENTRY_AUTH_TOKEN` is an EAS secret, never `EXPO_PUBLIC_` |

Everything starting `EXPO_PUBLIC_` is compiled into the app and readable by anyone who has it.

## Supabase redirect URLs to add (Authentication → URL configuration)
Needed for password-reset and confirmation links that open the app. Add each only to its own project.

| Project | Add |
|---|---|
| Local (`supabase/config.jsonc`) | `careroster-worker-dev://auth/confirm` (already set) |
| Staging | `careroster-worker-preview://auth/confirm` |
| Production (when the app is released) | `careroster-worker://auth/confirm`, then `https://<domain>/auth/confirm` once universal links work |

Until production has the app's address, a reset requested in a production build would fall back to the web app's address. Production builds aren't made in Phase 1.

## Staging database
`careroster-staging` was created empty on the free plan. Load the schema from the careroster repository (the only source of migrations):
```bash
cd ../careroster
npx supabase link --project-ref mgropyqhvelrckwjuglp   # asks for the staging database password
npx supabase db push
```
Then, in the staging dashboard: turn on authenticator-app and WebAuthn MFA, set the password rules (10 characters, letters and digits), add the redirect URL above, and create test organisations and accounts only. Never copy production data into staging.
