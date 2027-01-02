#!/usr/bin/env bash
# Every break in gate/break.py, one after the other on two gateways (standard, then Edge), and the
# output kept in $OUT (gate/breaks_md.py turns it into gate/breaks.md on the candidate branch): gate/break-all.sh [batch...]. About 90 minutes
# one after the other; $TEST_SLOT lets several of them, each with its own batches, run at the same time.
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
b stopped "$O" "ONLY='EJECT PALLET' WAIT_MS=90000 $O" "ONLY='signed out' $R" "ONLY='parts list' $M"
b simoff "ONLY='the simulator writes nothing' WAIT_MS=40000 $O" "ONLY='with the simulation off, START' $O" "ONLY='a journal its user' $R"
b simoff-label "ONLY='with the simulation off, START' $O"
b claims "ONLY='cannot be' $O" "ONLY='every button whose' $O" "ONLY='with the simulation off, START' $O" "ONLY='a tag that refuses' $R"
b refused "ONLY='keeps at a write' $R" "ONLY='a simulation switch' $R"
b refused-page "ONLY='a step that fails' $O"
b setup-undoes "ONLY='RUN SETUP twenty times' $O" "ONLY='whose timer is stopped' WAIT_MS=60000 $O"
b setup-blind "ONLY='whose timer is stopped' WAIT_MS=60000 $O"
b answers "ONLY='Setup shows the answer' WAIT_MS=60000 $O"
for m in rows lamps raw; do b mixed-$m "ONLY='reply on the page' $O" "ONLY='a step that fails' $O" "ONLY='with the line stopped changes' $O"; done
b jog-pause "ONLY='straight after' $O"
b lift-killed "ONLY='is killed' WAIT_MS=40000 $O"
b jog-passing "ONLY='straight from one' WAIT_MS=20000 $O"
b pieces "ONLY='never draws' $O"
b ack "d=\$(mktemp -d); cp -r tools project \$d; cd \$d; sed -i 's/ && await ack.isEnabled()//' tools/verify/ready.js; ONLY='acknowledge all' $O"
b hang "ONLY='that hangs' WAIT_MS=20000 $M"
b stall "ONLY='stood still' $M"
b download "node tools/test/suite-download.js"
# Last on this gateway: it can end without its tags.
rows=(); for r in simulation tags udt config alarms journal database tagProvider; do rows+=("WAIT_MS= node gate/mend.js; ONLY='repairs the $r row' $R"); done
rows[0]="ONLY='starts a simulation' $R"
b fixes "${rows[@]}"
tools/test/gateway.sh down
b header "ONLY='text in the header' $N"
b signin "ONLY=ign $N"
b account "ONLY='sign in, see' $N"
b errors "ONLY='page options' $M" "ONLY='cad viewer: Fit' $M" "$V/nav_fit.js" "$V/md_vars_check.js" "$V/contrast_sweep.js" "$V/scene_parity.js" "$V/scene_document_mode.js" "$V/scrollbar_sweep.js" "$V/status_colours.js --part=hud" "$V/cell3d_look.js --quality=sd"
b racking "$V/cell3d_look.js --quality=sd"
b scenery "$V/cell3d_look.js --quality=sd"
b paint "$V/cell3d_look.js --quality=hd"
b labels "$V/cell3d_look.js --quality=sd"
b sweeps "$V/nav_fit.js" "$V/md_vars_check.js" "$V/contrast_sweep.js" "$V/scene_document_mode.js" "ONLY='old address' $N" "ONLY='page options' $M" "ONLY='TAKE MANUAL' WAIT_MS=20000 $O"
b views "$V/cell3d_look.js --quality=sd"
b badge "$V/status_colours.js --part=hud"
b parity "$V/scene_parity.js"
b overview "$V/status_colours.js --part=overview"
b hud "$V/status_colours.js --part=hud"
b a11y "tools/test/a11y.sh /alarms"
b box "$V/scrollbar_sweep.js" "ONLY='cannot be' $O" "ONLY='sign in, see' $N"
b setup "WAIT_MS=20000 node tools/test/suite-setup.js"
tools/test/gateway.sh down
b jog "WAIT_MS=90000 node tools/test/suite-plc.js"
tools/test/gateway.sh down
b jog-lost "WAIT_MS=90000 node tools/test/suite-plc.js"
tools/test/gateway.sh down
for m in careless finger mouse reload killed killed-all screens; do b jog-$m "WAIT_MS=90000 node tools/test/suite-plc.js"; tools/test/gateway.sh down; done
# One after the other, each on a gateway that has forgotten the jog the one before could not end.
P="WAIT_MS=40000 node tools/test/suite-plc.js" again="docker restart machinehmi-test\${TEST_SLOT:+-\$TEST_SLOT} >/dev/null; until curl -fs \$GW_URL/system/webdev/\$MHD_PROJECT/admin?cmd=version >/dev/null; do sleep 1; done"
b jog-limit "ONLY='set up and changed' $P" "ONLY='goes over it' $P" "ONLY='RUN SETUP: no' $P" "ONLY='reads what was written: letting' $P" "ONLY='stands still' $P" "$again; ONLY='gets through' $P" "$again; ONLY='page is left' $P"
tools/test/gateway.sh down
for m in instant instant-control; do b jog-$m "ONLY='set up and changed' $P" "ONLY='goes over it' $P" "ONLY='RUN SETUP: no' $P" "ONLY='reads what was written: letting' $P" "ONLY='same instant' $P"; tools/test/gateway.sh down; done
b jog-twice "ONLY='set up and changed' $P" "ONLY='goes over it' $P" "ONLY='RUN SETUP: no' $P" "ONLY='reads what was written: letting' $P" "ONLY='is not forgotten' $P"
tools/test/gateway.sh down
b claims-new "node tools/test/suite-setup.js"
tools/test/gateway.sh down
b plc "WAIT_MS=90000 node tools/test/suite-plc.js" "until curl -fs \$GW_URL/system/webdev/\$MHD_PROJECT/admin?cmd=version >/dev/null; do sleep 1; done; ONLY='is set up and changed' node tools/test/suite-plc.js"
tools/test/gateway.sh down
b plc-import "WAIT_MS=90000 node tools/test/suite-plc.js"
tools/test/gateway.sh down
b upgrade "WAIT_MS=40000 node tools/test/suite-upgrade.js" "ONLY='is set up' node tools/test/suite-upgrade.js"
tools/test/gateway.sh down
b edge "ONLY='this is Edge' node tools/test/suite-edge.js" "ONLY='STEP file' node tools/test/suite-edge.js"
b edge-header "ONLY='text in the header' node tools/test/suite-edge.js"
b edge-restart "ONLY='STEP file' node tools/test/suite-edge.js" "ONLY='after a restart' WAIT_MS=120000 node tools/test/suite-edge.js"
b edge-project "ONLY='STEP file' node tools/test/suite-edge.js" "ONLY=backup node tools/test/suite-edge.js" "ONLY='project folder' node tools/test/suite-edge.js"
tools/test/gateway.sh down
