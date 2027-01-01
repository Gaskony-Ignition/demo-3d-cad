#!/usr/bin/env bash
# Every suite in docs/TESTING.md, each on a fresh gateway of its own; output in gate/results/. $LANES suites run side by
# side (default 1); of those that draw the 3D cell all the time, never more than one. $MARK is the release tooling's marker, which runs a suite and records the commit it passed on.
#   MARK=<test-mark.sh> A11Y_CHECK=<a11y-check.js> gate/run-all.sh [suite...]
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=${OUT:-gate/results}; mkdir -p "$out"
[ $# -gt 0 ] || set -- colours look models scene plc plc-edge edge operator upgrade upgrade-edge upgrade-1204 upgrade-1204-edge download download-edge routes nav scroll a11y
LANES=${LANES:-1}; q=$(mktemp -d); trap 'rm -rf "$q"' EXIT
for s in "$@"; do case $s in colours|look|models|scene) [ "$LANES" = 1 ] && echo "$s" >> "$q/light" || echo "$s" >> "$q/heavy" ;; *) echo "$s" >> "$q/light" ;; esac; done
touch "$q/light" "$q/heavy"
next() { flock "$q/lock" bash -c 'for f in "$@"; do l=$(head -1 "$f"); [ -z "$l" ] || { sed -i 1d "$f"; echo "$l"; exit; }; done' - "$@"; }
lane() {
  local n=$1 s t rc; shift
  while s=$(next "$@") && [ -n "$s" ]; do
    t=$(date +%s)
    TEST_SLOT=$n "${MARK:?}" "$PWD" "$s" > "$out/$s.log" 2>&1; rc=$?
    echo "$s exit $rc, $(( $(date +%s) - t )) s" | tee -a "$out/summary.txt"
  done
}
for n in $(seq "$LANES"); do if [ "$n" = 1 ]; then lane 1 "$q/heavy" "$q/light" & else lane "$n" "$q/light" & fi; done
wait
