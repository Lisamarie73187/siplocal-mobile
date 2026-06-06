#!/usr/bin/env bash
set -euo pipefail

WEB_ROOT="${WEB_ROOT:-../SipLocal}"

if [ ! -d "$WEB_ROOT/app/types" ]; then
  echo "Web repo not found at $WEB_ROOT. Set WEB_ROOT or run from monorepo."
  exit 1
fi

cd "$WEB_ROOT"

if command -v npm >/dev/null 2>&1 && [ -f package.json ]; then
  npm run db:types
else
  supabase gen types typescript --linked > app/types/supabase.ts
fi

MOBILE_ROOT="${MOBILE_ROOT:-..}"
mkdir -p "$MOBILE_ROOT/src/types"

cp app/types/supabase.ts "$MOBILE_ROOT/src/types/supabase.ts"
cp app/types/venue.ts "$MOBILE_ROOT/src/types/venue.ts"

echo "Synced supabase.ts and venue.ts -> $MOBILE_ROOT/src/types/"
