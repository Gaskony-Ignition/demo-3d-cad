#!/usr/bin/env bash
# Build the release zips into dist/:
#
#   3D_CAD_Demo-v<version>.zip        standard Ignition and Maker
#   3D_CAD_Demo_Edge-v<version>.zip   Ignition Edge: the same project on Edge's one tag provider
#
# Every release stamp is already in git: MachineDemo.plant.VERSION, and the title and
# description in project.json. The shared gates, checks and zip rules are package-project.sh,
# found in a folder above this repo or named by $PACKAGE_PROJECT.
# The project's own name on a gateway stays Machine_HMI_Demo.
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
PKG_NAME=3D_CAD_Demo
PKG_PROJECT=Machine_HMI_Demo
PKG_TITLE="3D and CAD Demo"
PKG_GATES="readme lint a11y"
PKG_EXCLUDE=.gaskony

_pp=${PACKAGE_PROJECT:-}; _d=$HERE
while [ -z "$_pp" ] && [ "$_d" != / ]; do _d=$(dirname "$_d"); [ -f "$_d/modules/package-project.sh" ] && _pp=$_d/modules/package-project.sh; done
[ -f "$_pp" ] || { echo "package: modules/package-project.sh not found above $HERE; set PACKAGE_PROJECT" >&2; exit 1; }

# The a11y gate checks what is deployed, so put the working tree on the gateway in
# tools/env.local.sh first.
pkg_before_a11y() {
  [ -f "$HERE/tools/env.local.sh" ] || { echo "package: no tools/env.local.sh to deploy to; copy env.example.sh, or pass --skip-a11y-check" >&2; exit 1; }
  (
    # shellcheck disable=SC1091
    source "$HERE/tools/env.local.sh"
    cd "$HERE/project" && tar cf - . | docker exec -i "$GW_CONTAINER" tar xf - -C "$GW_PROJECTS/$PKG_PROJECT"
    docker exec "$GW_CONTAINER" chown -R ignition:ignition "$GW_PROJECTS/$PKG_PROJECT"
  )
  "$HERE/tools/scan.sh"
}

# The version is written in two places; and every resource.json must list exactly the files
# beside it, or the gateway skips that resource without a word.
pkg_prebuild() {
  python3 -I - "$PKG_SRC" "$VERSION" <<'PY'
import json, os, re, sys
src, ver = sys.argv[1], sys.argv[2]
code = open(os.path.join(src, "ignition/script-python/MachineDemo/plant/code.py"), encoding="utf-8").read()
have = re.search(r'^VERSION = "([^"]+)"', code, re.M).group(1)
bad = [] if have == ver else ["MachineDemo.plant.VERSION is %s, project.json says %s" % (have, ver)]
for d, _dirs, files in os.walk(src):
    if "resource.json" not in files:
        continue
    want = set(json.load(open(os.path.join(d, "resource.json"))).get("files", []))
    real = {f for f in files if f not in ("resource.json", "thumbnail.png") and not f.endswith(".pyc")}
    want.discard("thumbnail.png")
    if want != real:
        bad.append("%s lists %s, the folder holds %s" % (d, sorted(want), sorted(real)))
if bad:
    sys.exit("package: " + "\npackage: ".join(bad))
PY
  "$HERE/tools/download/check.sh" "$HERE/project" || exit 1
}

pkg_postbuild() {
  "$HERE/tools/edge-build.sh" "$1"
  pkg_zip "$1" "${PKG_NAME}_Edge"
}

# shellcheck source=/dev/null
source "$_pp"
