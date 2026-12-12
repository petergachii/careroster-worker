#!/usr/bin/env bash
# Regenerates @careroster/contracts' database types from the local stack
# (which runs the careroster migrations). CI runs this and fails on any diff.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/packages/contracts/src/generated/database.types.ts"
npx supabase gen types typescript --local --schema public > "$out.tmp"
# One fixed format, so the file only changes when the schema does (the CLI and
# the Supabase API format their output differently).
npx prettier --no-config --parser typescript --print-width 100 --quote-props as-needed "$out.tmp" > "$out"
rm "$out.tmp"
echo "Wrote $out"
