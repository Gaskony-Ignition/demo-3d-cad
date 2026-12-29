#!/usr/bin/env bash
# Every suite in docs/TESTING.md, each on a fresh gateway; output in gate/results/. One gateway at a
# time. $MARK is the release tooling's marker, which runs a suite and records the commit it passed on.
#   MARK=<test-mark.sh> A11Y_CHECK=<a11y-check.js> gate/run-all.sh [suite...]
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=${OUT:-gate/results}; mkdir -p "$out"
[ $# -gt 0 ] || set -- routes nav operator models scene colours look scroll a11y edge upgrade upgrade-edge plc plc-edge
for s in "$@"; do
  t=$(date +%s)
  "${MARK:?}" "$PWD" "$s" > "$out/$s.log" 2>&1; rc=$?
  echo "$s exit $rc, $(( $(date +%s) - t )) s" | tee -a "$out/summary.txt"
done
