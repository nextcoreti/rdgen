#!/usr/bin/env bash
# RDGEN production deploy (run on the panel server as root).
#
#   bash scripts/deploy.sh [--force]
#
# - Refuses to run while a build is queued/in progress: restarting the backend
#   drops the in-memory GitHub polling and the job gets stuck at 95%.
# - Builds the frontend into .next-new and swaps it in only when it is done, so
#   the live panel never serves half-built files.
# - Copies every build's /_next/static into STATIC_DIR (never deleted). nginx
#   serves /_next/static from there, so asset requests never hit Next and never
#   return 5xx. This matters because the front proxy (Nginx Proxy Manager)
#   caches ANY response for .js/.css for 30 min, errors included.
set -euo pipefail

APP_DIR=${APP_DIR:-/opt/rdgen/rdgen-real}
STATIC_DIR=${STATIC_DIR:-/opt/rdgen/next-static}
FORCE=${1:-}

cd "$APP_DIR"

active=$(cd backend && node -e '
  const db = require("better-sqlite3")("data/rdgen.db", { readonly: true });
  const r = db.prepare("select count(*) n from jobs where status not in (?, ?)").get("completed", "failed");
  console.log(r.n);')
if [ "$active" != "0" ] && [ "$FORCE" != "--force" ]; then
  echo "ABORT: $active build(s) running. Deploy after they finish (or --force)." >&2
  exit 1
fi

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "ABORT: tracked files changed on the server; resolve before deploying." >&2
  exit 1
fi

cp backend/data/rdgen.db "/root/rdgen.db.bak-$(date +%Y%m%d%H%M%S)"
before=$(git rev-parse HEAD)
git pull --ff-only
git log -1 --oneline
# Reinstall dependencies only when the lockfile changed (npm ci wipes
# node_modules, which the running services still load from).
deps_changed() { ! git diff --quiet "$before" HEAD -- "$1/package-lock.json"; }

echo "== backend build"
(cd backend && if deps_changed backend; then npm ci --no-audit --no-fund >/dev/null; fi; npm run build)

echo "== frontend build (.next-new)"
(cd frontend && if deps_changed frontend; then npm ci --no-audit --no-fund >/dev/null; fi; rm -rf .next-new && NEXT_DIST_DIR=.next-new npm run build)

mkdir -p "$STATIC_DIR"
cp -a frontend/.next-new/static/. "$STATIC_DIR/"

echo "== swap and restart"
rm -rf frontend/.next-old
[ -d frontend/.next ] && mv frontend/.next frontend/.next-old
mv frontend/.next-new frontend/.next
systemctl restart rdgen-backend rdgen-frontend

for i in $(seq 1 30); do
  curl -fs -o /dev/null http://127.0.0.1:3000/login && break
  sleep 1
done
rm -rf frontend/.next-old

fail=0
check() { c=$(curl -s -o /dev/null -w "%{http_code}" "$2"); echo "$1 $c"; [ "$c" = "$3" ] || fail=1; }
check "frontend /login" http://127.0.0.1:5000/login 200
check "api (no session)" http://127.0.0.1:5000/api/auth/check 401
for f in $(curl -s http://127.0.0.1:5000/login | grep -oE '/_next/static/[^"]+\.(js|css)' | sort -u); do
  check "$f" "http://127.0.0.1:5000$f" 200
done
[ "$fail" = 0 ] && echo "DEPLOY OK" || { echo "DEPLOY CHECK FAILED" >&2; exit 1; }
