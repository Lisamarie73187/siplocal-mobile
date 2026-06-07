#!/usr/bin/env bash
set -euo pipefail

# Usage: scripts/sync-db-types.sh [--local]
#   --local  generate types from the local Docker Supabase stack
#            (supabase start) instead of the linked remote project.
#            Use this when the linked project's schema is behind
#            migrations that only exist locally.
SOURCE="linked"
for arg in "$@"; do
  case "$arg" in
    --local) SOURCE="local" ;;
    *)
      echo "Unknown argument: $arg"
      echo "Usage: $0 [--local]"
      exit 1
      ;;
  esac
done

WEB_ROOT="${WEB_ROOT:-../SipLocal}"

if [ ! -d "$WEB_ROOT/app/types" ]; then
  echo "Web repo not found at $WEB_ROOT. Set WEB_ROOT or run from monorepo."
  exit 1
fi

MOBILE_ROOT="${MOBILE_ROOT:-..}"
mkdir -p "$MOBILE_ROOT/src/types"

cd "$WEB_ROOT"

if [ "$SOURCE" = "local" ]; then
  echo "Generating types from local Docker Supabase stack (supabase gen types --local)..."
  supabase gen types typescript --local > app/types/supabase.ts
else
  if command -v npm >/dev/null 2>&1 && [ -f package.json ]; then
    npm run db:types
  else
    supabase gen types typescript --linked > app/types/supabase.ts
  fi
fi

cp app/types/supabase.ts "$MOBILE_ROOT/src/types/supabase.ts"
cp app/types/venue.ts "$MOBILE_ROOT/src/types/venue.ts"

echo "Synced supabase.ts and venue.ts -> $MOBILE_ROOT/src/types/ (source: $SOURCE)"
