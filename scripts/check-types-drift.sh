#!/usr/bin/env bash
# Compares the committed database types with types generated from the local
# stack (the careroster migrations). Layout and the PostgREST version hint are
# ignored; any difference in tables, columns, functions or enums fails.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
committed="$root/packages/contracts/src/generated/database.types.ts"
tmp="$(mktemp -d)"
npx supabase gen types typescript --local --schema public > "$tmp/generated.ts"
node "$root/scripts/normalise-types.mjs" "$tmp/generated.ts" "$tmp/a.ts"
node "$root/scripts/normalise-types.mjs" "$committed" "$tmp/b.ts"
if ! diff -u "$tmp/b.ts" "$tmp/a.ts"; then
  echo "Database types differ from the careroster migrations. Regenerate them (docs/CONTRACTS.md) and bump @careroster/contracts." >&2
  exit 1
fi
echo "Database types match the migrations."
