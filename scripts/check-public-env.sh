#!/usr/bin/env bash
# Every EXPO_PUBLIC_* variable is compiled into the app. Fail if one exists
# that isn't on this list (a secret added under a public name would ship).
set -euo pipefail
allowed="EXPO_PUBLIC_APP_ENV EXPO_PUBLIC_SUPABASE_URL EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY EXPO_PUBLIC_WEB_URL EXPO_PUBLIC_PASSKEY_RP_ID EXPO_PUBLIC_SENTRY_DSN"
bad=0
for name in $(env | sed -n 's/^\(EXPO_PUBLIC_[A-Z0-9_]*\)=.*/\1/p'); do
  case " $allowed " in *" $name "*) ;; *) echo "Not allowed: $name" >&2; bad=1 ;; esac
done
# Names used in the app's code must also be on the list.
for name in $(grep -rhoE "EXPO_PUBLIC_[A-Z0-9_]+" apps/worker/src apps/worker/app.config.ts | sort -u); do
  case " $allowed " in *" $name "*) ;; *) echo "Not allowed in code: $name" >&2; bad=1 ;; esac
done
exit $bad
