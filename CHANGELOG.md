# Changelog

Versions follow the CareRoster convention: each completed phase or update is
the next number (1.0.1, 1.0.2 … 1.0.9, then 1.1.0).

## 1.0.1 — Phase 1 foundation (12 Dec 2026, not released)
- Monorepo: `apps/worker` (Expo SDK 58) and `packages/contracts` (`@careroster/contracts` 0.1.0).
- Design system from the web app's tokens; light, dark and System default themes, saved on the device.
- Five-tab navigation with permission-aware tabs; structured placeholders for Phase 2–4 screens.
- Authentication: email and password, sign-out, password reset, email-link landing, staff invitations, authenticator-app second step, session restore and expiry.
- Native passkey MFA adapter and spike screen (not yet run on devices; needs the domain).
- Secure session storage (Keychain/Keystore), redacting logger, Sentry without personal data, environment guards.
- CI: typecheck, lint, tests, dependency audit, bundle check, contracts drift check, gitleaks, CodeQL; manual EAS build workflow.
