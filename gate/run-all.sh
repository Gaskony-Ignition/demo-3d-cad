#!/usr/bin/env bash
# Every suite in docs/TESTING.md, each on a fresh gateway, marked for the current commit by the
# workspace's test-mark.sh; output in gate/results/. One gateway at a time.
#   MARK=<workspace>/modules/test-mark.sh A11Y_CHECK=<a11y-check.js> gate/run-all.sh [suite...]
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
out=${OUT:-gate/results}; mkdir -p "$out"
[ $# -gt 0 ] || set -- routes nav operator models scene colours look scroll a11y edge
for s in "$@"; do
  t=$(date +%s)
  "${MARK:?}" "$PWD" "$s" > "$out/$s.log" 2>&1; rc=$?
  echo "$s exit $rc, $(( $(date +%s) - t )) s" | tee -a "$out/summary.txt"
done
