#!/usr/bin/env bash
# Copies the database migrations from a checkout of the careroster repository
# (the single source of truth) into supabase/migrations for the local stack.
# The copies are git-ignored here, so this repository never holds its own schema.
#
#   CAREROSTER_DIR=../careroster scripts/sync-migrations.sh
set -euo pipefail
src="${CAREROSTER_DIR:-../careroster}/supabase/migrations"
dest="$(cd "$(dirname "$0")/.." && pwd)/supabase/migrations"
if [ ! -d "$src" ]; then
  echo "No migrations at $src. Clone github.com/petergachii/careroster next to this repository, or set CAREROSTER_DIR." >&2
  exit 1
fi
rm -rf "$dest"
mkdir -p "$dest"
cp "$src"/*.sql "$dest"/
echo "Copied $(ls "$dest" | wc -l | tr -d ' ') migrations from $src"
