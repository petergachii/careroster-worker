# CareRoster Worker

The mobile app for support workers using CareRoster. React Native with Expo,
on the same Supabase backend as the CareRoster web app
([petergachii/careroster](https://github.com/petergachii/careroster)). There
is one database; the app signs in as the worker, and Postgres Row Level
Security and database functions decide everything it can see or change.

**Status:** Phase 1 (foundation), app version 1.0.1. See [CHANGELOG.md](CHANGELOG.md).

## Layout
```
apps/worker            Expo app (Expo Router, TypeScript)
  src/app              routes: (auth), (tabs), settings, verify, auth/confirm, invite/[token], dev
  src/components       shared components (all colours from the theme)
  src/theme            design tokens, light/dark/system theme
  src/features         session (memberships, permissions, assurance), passkey (native WebAuthn MFA)
  src/lib              env guards, Supabase client, SecureStore session storage, logger, Sentry, deep links
  test                 Jest + React Native Testing Library
packages/contracts     @careroster/contracts: generated DB types, permission keys, enums, Zod schemas, RPC allow-list
supabase               local Supabase (Docker) configuration; migrations are copied from careroster, never kept here
scripts                migration sync and type generation
docs                   architecture, environments, contracts, design system, security, passkey spike, testing
```

## Quick start
```bash
nvm use                       # Node 22
npm install
npm run typecheck && npm run lint && npm test     # builds the contracts package first
cd apps/worker && eas env:pull --environment development   # writes .env.local (staging values); never production
npx expo start --dev-client
```
The app needs a development build (it uses native modules: SecureStore,
SQLite, passkeys). Build one with EAS: `npx eas-cli build --profile development`.
Expo Go won't run it.

The npm scripts work in Windows Command Prompt, PowerShell, macOS and Linux.
The `scripts/*.sh` helpers need bash: on Windows, run them from Git Bash or WSL.

Local backend (needs Docker):
```bash
CAREROSTER_DIR=../careroster scripts/sync-migrations.sh
npx supabase start
```

## Scripts (from the repository root)
| Command | What it does |
|---|---|
| `npm run typecheck` | Builds contracts, then TypeScript in every workspace |
| `npm run lint` | ESLint (Expo rules, no console, no secrets) |
| `npm test` | Builds contracts, then contracts (Vitest) and app (Jest) tests |
| `npm run build:contracts` | Builds `@careroster/contracts` |
| `scripts/gen-types.sh` | Regenerates database types from the local stack |

## Rules
- Never add a Supabase secret or service-role key, or any private credential, to this repository or its builds.
- Never point a development or preview build at production; `app.config.ts` and `src/lib/env.ts` refuse to.
- Business rules and authorisation stay in the database. The app hides what a role can't use; it never decides access.
- Read [docs/SECURITY.md](docs/SECURITY.md) before changing authentication, storage or logging.
