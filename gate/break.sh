#!/usr/bin/env bash
# Show that the tests fail when the demo is broken: gate/break.sh <batch> <suite command>...
# Starts a gateway, sets the demo up, breaks a copy of the project (gate/break.py), puts
# that on the gateway and runs the suites given. A suite that passes here is a bad suite.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
batch=$1; shift
state=tools/test/.gateway${TEST_SLOT:+-$TEST_SLOT}
edition=standard; case $batch in edge*) edition=edge ;; esac
tmp=$(mktemp -d); trap 'rm -rf "$tmp"; [ -n "${KEEP:-}" ] || tools/test/gateway.sh down' EXIT
export GW_URL=http://localhost:${TEST_PORT:-$((8588 + ${TEST_SLOT:-0}))} WAIT_MS=${WAIT_MS:-8000} EDITION=$edition
git ls-files -z project | xargs -0 cp --parents -t "$tmp"
python3 gate/break.py "$batch" "$tmp/project"
[ $edition = standard ] || tools/edge-build.sh "$tmp/project"
(cd "$tmp/project" && zip -qr ../broken.zip .)
[ $batch != download ] || export UNDER_TEST=$tmp/broken.zip
case $batch in
  # The first run needs a gateway that has never been set up, the upgrade one with the published version.
  setup|claims-new) tools/test/gateway.sh down; tools/test/gateway.sh up standard "$tmp/broken.zip" ;;
  upgrade|plc|plc-import|jog|jog-lost|jog-careless|jog-finger|jog-mouse|jog-reload) tools/test/gateway.sh down; tools/test/gateway.sh up standard "$(tools/test/gateway.sh published 1.19.3 standard)"; export NEW_ZIP=$tmp/broken.zip ;;
  *) # The others one that is set up: with the sound project, which is then replaced.
    if ! docker inspect "machinehmi-test${TEST_SLOT:+-$TEST_SLOT}" >/dev/null 2>&1; then tools/test/gateway.sh up $edition; MHD_PROJECT=$(cat "$state/project") WAIT_MS= node tools/test/suite-setup.js; fi
    tools/test/gateway.sh deploy "$tmp/broken.zip" ;;
esac
MHD_PROJECT=$(cat "$state/project"); export MHD_PROJECT
for c in "$@"; do echo "== $batch: $c"; bash -c "$c" || true; done
