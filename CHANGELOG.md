# Changelog

Versions follow the CareRoster convention: each completed phase or update is
the next number (1.0.1, 1.0.2 … 1.0.9, then 1.1.0).

## 1.0.2 — Phase 2: shifts, attendance and checklists (14 Dec 2026, not released)
- **My Shifts:** offers waiting for an answer, then Today, Upcoming (60 days) and Completed (last two weeks); a month calendar (Monday first) with a dot on days that have shifts. Pull to refresh. Times are shown in the organisation's time zone.
- **Accept or decline** offers, and confirm or decline assignments, with an optional reason (`respond_to_shift_offer`).
- **Shift detail:** times, address, coordinator phone (tap to call), support-type instructions, and a compact header for each participant with their alert count.
- **Participant profile** in five tabs: Detail, Documents (CareRoster has no participant documents yet; the tab says so), Goals, Contact (tap to call), Risks & Health. What appears is decided by RLS: support and risk details only once the worker is assigned or accepted; withheld sections say "Not available", never an error.
- **Clock in and out** with server time. One request id per attempt, so a retry after a dropped connection can't record twice. Late (>10 min) and early (>10 min) reasons, "did you complete everything", and location only when the organisation allows it and the worker ticks the box — one foreground reading, never background (`expo-location`, Android background permission blocked, no iOS "Always" text).
- **Progress note before clock-out** (new web 1.2.9 setting): the app checks `my_clock_out_requirements`, names the participants still missing a note, and lets the worker ask a coordinator to approve clocking out without it. Writing notes in the app is Phase 3; until then the app points to the web.
- **Checklists:** start, answer each item (with an explanation where the database requires one) and see progress; closed 12 hours after clock-out.
- **Report a problem** (participant cancelled, interrupted, emergency, can't do the shift) — notifies the coordinator.
- **Home** shows the real next or current shift and how many offers are waiting.
- Contracts 0.2.0: regenerated types (web migrations 0045–0046), `ATTENDANCE_RULES`, `attendanceRefusal`, `clockOutRequirementsSchema`, worker exception kinds, two new worker RPCs.
- CI: the contracts drift check now uses the careroster ref in `.careroster-ref` (the branch with 0045–0046 until it's merged; then set it back to `main`). Dependabot no longer proposes React, React Native or Expo package bumps on their own.
- Needs a **new development build** (`expo-location` is a native module).

## 1.0.1 — Phase 1 foundation (12 Dec 2026, not released)
- Monorepo: `apps/worker` (Expo SDK 58) and `packages/contracts` (`@careroster/contracts` 0.1.0).
- Design system from the web app's tokens; light, dark and System default themes, saved on the device.
- Five-tab navigation with permission-aware tabs; structured placeholders for Phase 2–4 screens.
- Authentication: email and password, sign-out, password reset, email-link landing, staff invitations, authenticator-app second step, session restore and expiry.
- Native passkey MFA adapter and spike screen (not yet run on devices; needs the domain).
- Secure session storage (Keychain/Keystore), redacting logger, Sentry without personal data, environment guards.
- CI: typecheck, lint, tests, dependency audit, bundle check, contracts drift check, gitleaks, CodeQL; manual EAS build workflow.
