#!/usr/bin/env bash
# Regenerates @careroster/contracts' database types from the local stack
# (which runs the careroster migrations). CI runs this and fails on any diff.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/packages/contracts/src/generated/database.types.ts"
npx supabase gen types typescript --local --schema public > "$out.tmp"
mv "$out.tmp" "$out"
echo "Wrote $out"
