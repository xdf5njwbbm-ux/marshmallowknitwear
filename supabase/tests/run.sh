#!/usr/bin/env bash
# Runs the database security tests against a throwaway PostgreSQL database.
#
#   bash supabase/tests/run.sh                 # starts a temporary local server (needs PostgreSQL 15+ binaries)
#   DATABASE_URL=postgres://... bash supabase/tests/run.sh   # uses an existing EMPTY database (CI)
#
# Never point DATABASE_URL at a real Supabase project: the tests create fake Auth tables.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
MIGRATIONS="$ROOT/supabase/migrations"
TESTS="$ROOT/supabase/tests"

cleanup() { :; }
trap 'cleanup' EXIT

if [[ -z "${DATABASE_URL:-}" ]]; then
  PG_BIN="$(dirname "$(command -v pg_ctl 2>/dev/null || ls /usr/lib/postgresql/*/bin/pg_ctl 2>/dev/null | sort -V | tail -1)")"
  if [[ ! -x "$PG_BIN/pg_ctl" ]]; then
    echo "PostgreSQL server binaries not found. Install PostgreSQL 15+ or set DATABASE_URL." >&2
    exit 1
  fi
  DATA_DIR="$(mktemp -d)"
  PORT="${PGPORT_TEST:-54329}"
  RUN_AS=()
  if [[ "$(id -u)" == "0" ]]; then
    # initdb refuses to run as root; use the postgres OS user if it exists.
    chown -R postgres "$DATA_DIR"
    RUN_AS=(runuser -u postgres --)
  fi
  "${RUN_AS[@]}" "$PG_BIN/initdb" -D "$DATA_DIR" -U postgres -A trust >/dev/null
  "${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$DATA_DIR" -o "-p $PORT -k /tmp -c listen_addresses=''" -w start >/dev/null
  cleanup() { "${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$DATA_DIR" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DATA_DIR"; }
  DATABASE_URL="postgresql://postgres@/postgres?host=/tmp&port=$PORT"
fi

PSQL=(psql "$DATABASE_URL" -X -q -v ON_ERROR_STOP=1)

"${PSQL[@]}" -f "$TESTS/stub_supabase.sql" >/dev/null
for f in "$MIGRATIONS"/*.sql; do
  echo "applying $(basename "$f")"
  "${PSQL[@]}" -f "$f" >/dev/null
done

# Query results are discarded; the checks report through NOTICE lines on stderr.
if ! OUT="$("${PSQL[@]}" -o /dev/null -f "$TESTS/security_test.sql" 2>&1)"; then
  echo "$OUT" | sed -E 's/^psql:[^ ]+ (NOTICE:  )?//' | grep -vE '^\s*$'
  exit 1
fi
echo "$OUT" | grep -oE 'ok - .*' | sed 's/^/  /'
PASSED="$(echo "$OUT" | grep -c 'ok - ' || true)"
if echo "$OUT" | grep -q 'ALL SECURITY TESTS PASSED'; then
  echo "All $PASSED security checks passed."
else
  echo "Security tests did not finish." >&2
  exit 1
fi

# Certification tests build on the fixtures above.
if ! OUT="$("${PSQL[@]}" -o /dev/null -f "$TESTS/cert_test.sql" 2>&1)"; then
  echo "$OUT" | sed -E 's/^psql:[^ ]+ (NOTICE:  )?//' | grep -vE '^\s*$'
  exit 1
fi
echo "$OUT" | grep -oE 'ok - .*' | sed 's/^/  /'
PASSED="$(echo "$OUT" | grep -c 'ok - ' || true)"
if echo "$OUT" | grep -q 'ALL CERTIFICATION TESTS PASSED'; then
  echo "All $PASSED certification checks passed."
else
  echo "Certification tests did not finish." >&2
  exit 1
fi

# Onboarding tests build on both sets of fixtures.
if ! OUT="$("${PSQL[@]}" -o /dev/null -f "$TESTS/onboarding_test.sql" 2>&1)"; then
  echo "$OUT" | sed -E 's/^psql:[^ ]+ (NOTICE:  )?//' | grep -vE '^\s*$'
  exit 1
fi
echo "$OUT" | grep -oE 'ok - .*' | sed 's/^/  /'
PASSED="$(echo "$OUT" | grep -c 'ok - ' || true)"
if echo "$OUT" | grep -q 'ALL ONBOARDING TESTS PASSED'; then
  echo "All $PASSED onboarding checks passed."
else
  echo "Onboarding tests did not finish." >&2
  exit 1
fi
