#!/usr/bin/env bash
# Run one suite on a throwaway gateway of its own: start it, set the demo up from the
# page, run the suite, remove it whatever happened.
#
#   tools/test/run.sh <suite> [<zip>]
#
# Suites: operator, nav, models, routes, scene, colours, look, scroll, a11y, edge, upgrade,
# upgrade-edge, upgrade-1204, upgrade-1204-edge, plc, plc-edge, download, download-edge.
# Without a zip the working tree is what runs; with one, that release zip is.
# $KEEP=1 leaves the gateway up.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
suite=${1:?suite}; zip=${2:-}
[ -z "$zip" ] || { UNDER_TEST=$(realpath "$zip"); export UNDER_TEST; }   # not $ZIP, which the zip program takes for its own options
edition=standard; case $suite in edge|*-edge) edition=edge ;; esac
# These start from a published version, 1.19.3 or the one in the suite's name; the zip, or the working tree, goes over it.
FROM=1.19.3; case $suite in *1204*) FROM=1.20.4 ;; esac; export FROM
case $suite in upgrade*|plc*) export NEW_ZIP=${zip:+$(realpath "$zip")}; zip=$(tools/test/gateway.sh published $FROM $edition) ;; esac
[ -n "${KEEP:-}" ] || trap 'tools/test/gateway.sh down' EXIT
GW_URL=$(tools/test/gateway.sh up "$edition" "$zip" | tail -1); export GW_URL EDITION=$edition
MHD_PROJECT=$(cat "tools/test/.gateway${TEST_SLOT:+-$TEST_SLOT}/project"); export MHD_PROJECT

# Runs its arguments side by side; fails if any of them fails.
together() {
  local pids=() rc=0 p
  for c in "$@"; do bash -c "$c" & pids+=($!); done
  for p in "${pids[@]}"; do wait "$p" || rc=1; done
  return $rc
}
v=tools/verify
case $suite in upgrade*) node tools/test/suite-upgrade.js; exit ;; plc*) node tools/test/suite-plc.js; exit ;; esac
node tools/test/suite-setup.js
case $suite in
  operator|nav|models|routes|download*) node "tools/test/suite-${suite%-edge}.js" ;;
  # What the 3D page is built from, and what every page reads in.
  scene)   together "node $v/scene_parity.js" "node $v/scene_document_mode.js"
           together "node $v/nav_fit.js" "node $v/md_vars_check.js" "node $v/contrast_sweep.js" ;;
  colours) node $v/status_colours.js --part=overview
           together "node $v/status_colours.js --part=hud" "node $v/status_colours.js --part=scene"
           node $v/status_colours.js --part=hd ;;
  look)    node $v/cell3d_look.js --quality=sd; node $v/cell3d_look.js --quality=hd ;;
  scroll)  node $v/scrollbar_sweep.js ;;
  a11y)    tools/test/a11y.sh ;;
  edge)    node tools/test/suite-edge.js; ONLY=cad node tools/test/suite-models.js; node tools/test/suite-operator.js ;;
  *) echo "run: no suite called $suite" >&2; exit 2 ;;
esac
