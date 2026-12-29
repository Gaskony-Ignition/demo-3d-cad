#!/usr/bin/env bash
# Every break in gate/breaks.md, one after the other on two gateways (standard, then Edge), and the
# record written from what they print: gate/break-all.sh [batch...]. About 40 minutes.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
export A11Y_CHECK=${A11Y_CHECK:?}
O="node tools/test/suite-operator.js" M="node tools/test/suite-models.js" N="node tools/test/suite-nav.js" R="node tools/test/suite-routes.js" V="node tools/verify"
log=${OUT:-build/breaks}; mkdir -p "$log"
want=" $* "
b() { local n=$1; shift; [ "$want" = "  " ] || [[ $want == *" $n "* ]] || return 0; KEEP=1 gate/break.sh "$n" "$@" > "$log/$n.log" 2>&1; echo "$n done"; }
b controls "$N" "$O" "$M"
b inner "$O" "ONLY=cad $M" "ONLY=Geometry $M"
b page "$M" "ONLY='open guard' $O" "$V/cell3d_look.js --quality=sd" "$V/status_colours.js --part=hd" "$V/status_colours.js --part=scene"
b library "$R" "ONLY='STOP LINE' $O" "ONLY='TAKE MANUAL' $O"
b stopped "$O" "ONLY='signed out' $R" "ONLY='parts list' $M"
b fixes "ONLY=setup.fix $R"
b signin "ONLY=ign $N"
b account "ONLY='sign in, see' $N"
b errors "ONLY='page options' $M" "ONLY='cad viewer: Fit' $M" "$V/nav_fit.js" "$V/md_vars_check.js" "$V/contrast_sweep.js" "$V/scene_parity.js" "$V/scene_document_mode.js" "$V/scrollbar_sweep.js" "$V/status_colours.js --part=hud" "$V/cell3d_look.js --quality=sd"
b racking "$V/cell3d_look.js --quality=sd"
b scenery "$V/cell3d_look.js --quality=sd"
b sweeps "$V/nav_fit.js" "$V/md_vars_check.js" "$V/contrast_sweep.js" "$V/scene_document_mode.js" "ONLY='old address' $N" "ONLY='page options' $M" "ONLY='TAKE MANUAL' WAIT_MS=20000 $O"
b parity "$V/scene_parity.js"
b overview "$V/status_colours.js --part=overview"
b hud "$V/status_colours.js --part=hud"
b a11y "tools/test/a11y.sh /alarms"
b box "$V/scrollbar_sweep.js" "ONLY='cannot be' $O" "ONLY='sign in, see' $N"
b setup "WAIT_MS=20000 node tools/test/suite-setup.js"
tools/test/gateway.sh down
b upgrade "node tools/test/suite-upgrade.js"
tools/test/gateway.sh down
b edge "ONLY='this is Edge' node tools/test/suite-edge.js" "ONLY='STEP file' node tools/test/suite-edge.js"
b edge-restart "ONLY='STEP file' node tools/test/suite-edge.js" "ONLY='after a restart' node tools/test/suite-edge.js"
b edge-project "ONLY='STEP file' node tools/test/suite-edge.js" "ONLY='project folder' node tools/test/suite-edge.js" "ONLY=backup node tools/test/suite-edge.js"
tools/test/gateway.sh down
