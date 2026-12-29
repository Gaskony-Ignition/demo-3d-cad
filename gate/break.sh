#!/usr/bin/env bash
# Show that the tests fail when the demo is broken: gate/break.sh <batch> <suite command>...
# Starts a gateway, sets the demo up, breaks a copy of the project (gate/break.py), puts
# that on the gateway and runs the suites given. A suite that passes here is a bad suite.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
batch=$1; shift
tmp=$(mktemp -d); trap 'rm -rf "$tmp"; [ -n "${KEEP:-}" ] || tools/test/gateway.sh down' EXIT
if [ "$batch" = setup ]; then :; elif ! docker inspect machinehmi-test >/dev/null 2>&1; then
  GW_URL=$(tools/test/gateway.sh up standard | tail -1) && export GW_URL && node tools/test/suite-setup.js >/dev/null
fi
export GW_URL=${GW_URL:-http://localhost:8588} WAIT_MS=${WAIT_MS:-8000}
git ls-files -z project | xargs -0 cp --parents -t "$tmp"
python3 gate/break.py "$batch" "$tmp/project"
(cd "$tmp/project" && zip -qr ../broken.zip .)
# The first run needs a gateway that has never been set up; the others one that has.
if [ "$batch" = setup ]; then tools/test/gateway.sh down; tools/test/gateway.sh up standard "$tmp/broken.zip"
else tools/test/gateway.sh deploy "$tmp/broken.zip"; fi
for c in "$@"; do echo "== $batch: $c"; bash -c "$c" || true; done
