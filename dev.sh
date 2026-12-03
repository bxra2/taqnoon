#!/usr/bin/env bash
# Rebuild the frontend, then (re)start the Go server.
#
# Usage: ./dev.sh
#   - Builds frontend/ -> frontend/dist (served by the Go server).
#   - Stops any server already listening on $PORT.
#   - Starts `go run .` in the foreground (Ctrl+C to stop).
set -euo pipefail

# Resolve the repository root (the directory containing this script) so the
# script works no matter where it is invoked from.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${PORT:-8080}"

echo "==> Building frontend (npm run build)..."
npm --prefix "$ROOT_DIR/frontend" run build

echo "==> Stopping any server already on :$PORT ..."
if command -v fuser >/dev/null 2>&1; then
    fuser -k "${PORT}/tcp" 2>/dev/null || true
elif command -v lsof >/dev/null 2>&1; then
    PIDS="$(lsof -ti tcp:"$PORT" 2>/dev/null || true)"
    if [ -n "$PIDS" ]; then
        # shellcheck disable=SC2086
        kill $PIDS 2>/dev/null || true
    fi
else
    echo "warning: neither fuser nor lsof found; skipping shutdown" >&2
fi

# Give the old process a moment to release the port.
sleep 1

echo "==> Starting Go server on :$PORT ..."
cd "$ROOT_DIR"
exec go run .
