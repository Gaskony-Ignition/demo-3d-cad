#!/usr/bin/env bash
# The accessibility checker in $A11Y_CHECK on every page, or on the routes given. /signin is left
# out: it leaves for the identity provider's own page.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
pages=$(mktemp --suffix=.json); trap 'rm -f "$pages"' EXIT
jq 'del(.pages["/signin"])' project/com.inductiveautomation.perspective/page-config/config.json > "$pages"
export GATEWAY=$GW_URL
check=${A11Y_CHECK:?set A11Y_CHECK to the path of a11y-check.js}
if [ $# -gt 0 ]; then node "$check" "$MHD_PROJECT" "$@" --theme dark-cool; else node "$check" "$MHD_PROJECT" --theme dark-cool --page-config "$pages"; fi
