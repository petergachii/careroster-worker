# Native passkey spike

**Status (12 Dec 2026): code ready, not run on a device.** It can't run until
the permanent domain is approved and live, an Apple Developer membership
exists, and staging has the schema. No result below is claimed until it has
been run on a real iPhone and a real Android phone.

## What it must prove
After password sign-in, the phone's own passkey prompt (Face ID, Touch ID,
fingerprint or device PIN) produces a WebAuthn assertion that **Supabase Auth
verifies**, giving a session at `aal2` with `mfa/webauthn` in `amr`, which the
database's existing checks (`private.session_passkey_at`, `pre_request_check`)
accept. A local biometric unlock alone must never count.

## How the app does it (verified against installed source)
`supabase-js` 2.120 (`@supabase/auth-js`):
- `mfa.challenge({ factorId, webauthn: { rpId } })` returns options with binary fields decoded to `ArrayBuffer` (pure JavaScript; works in React Native).
- `mfa.verify({ factorId, challengeId, webauthn: { rpId, type, credential_response } })` serialises the credential by calling `credential.toJSON()` when it exists.

`src/features/passkey/convert.ts` re-encodes the options as base64url for
`react-native-passkey` 3.7.1 (AuthenticationServices on iOS, Credential Manager
on Android) and wraps the native JSON result in an object whose `toJSON()`
returns it unchanged. The app never creates or alters a challenge or
signature, and it refuses options whose relying party isn't the build's domain.

The experimental passwordless `auth.passkey` API is not used: it is a
different sign-in method from the WebAuthn MFA factor the database checks.

## Prerequisites
1. Domain approved and live; web app serving both files below.
2. Supabase (staging) Auth: WebAuthn MFA enabled; relying-party ID = the domain; allowed origins include `https://<domain>` and `android:apk-key-hash:<hash>` for each Android signing key.
3. `apple-app-site-association` (JSON, HTTPS, no redirect):
   ```json
   { "webcredentials": { "apps": ["<TEAMID>.au.careroster.worker.preview"] },
     "applinks": { "details": [{ "appIDs": ["<TEAMID>.au.careroster.worker.preview"], "components": [{ "/": "/auth/confirm*" }, { "/": "/invite/*" }] }] } }
   ```
4. `assetlinks.json`:
   ```json
   [{ "relation": ["delegate_permission/common.get_login_creds", "delegate_permission/common.handle_all_urls"],
      "target": { "namespace": "android_app", "package_name": "au.careroster.worker.preview",
                  "sha256_cert_fingerprints": ["<EAS signing key SHA-256>"] } }]
   ```
5. EAS `preview` build with `EXPO_PUBLIC_PASSKEY_RP_ID=<domain>` and staging Supabase values.
6. A staging test account (password set), in a staging test organisation.

## Test script (run on each phone)
1. Install the preview build. Sign in with the test account.
2. Profile → Settings → Security → **Passkey test**. Note the "Start" line: expect `aal=aal1`, `pass=false`.
3. Tap **Register a passkey on this phone**; complete Face ID / fingerprint. Expect `Register: ok`.
4. Sign out. Sign in again with the password: the app asks for the second step. Tap **Use your passkey**; complete the prompt.
5. Open the Passkey test screen. Expect `aal=aal2`, `amr=[password,mfa/webauthn]`, `pass=true`, `db: session_aal=aal2 session_passkey_at=<time>`, `table read: ok`.
6. Tap **Verify with the passkey**, then cancel the prompt. Expect `failed: UserCancelled` and the session unchanged.
7. Tap **Share results** and send the text.
8. Negative check: install a build whose domain has no association file entry (ask for a "wrong domain" build). Expect the phone to refuse; no factor created.

## Results
| Check | iPhone | Android |
|---|---|---|
| Register passkey (factor verified) | Not run | Not run |
| Second step with passkey → `aal2` + `mfa/webauthn` | Not run | Not run |
| Database reports passkey session | Not run | Not run |
| Cancelled prompt leaves `aal1` | Not run | Not run |
| Wrong domain refused | Not run | Not run |
| App lock biometric alone stays `aal1` | Not built (Phase 5) | Not built (Phase 5) |

Device, OS version and build number are recorded with each result.

## If Android fails at verification
The likely cause is the `android:apk-key-hash` origin not being accepted for
WebAuthn MFA. Check the exact `origin` in the failing request (Supabase Auth
logs), confirm it's in the allowed origins, and if Supabase rejects that format
for MFA, raise it with Supabase support before considering any other design.
