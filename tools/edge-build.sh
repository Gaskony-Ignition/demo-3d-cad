#!/usr/bin/env bash
# Turn a copy of project/ into the Edge build, in place: edge-build.sh <dir>
#
# Edge has one realtime tag provider, called `edge`, so every reference to [MachineDemo]
# is renamed. The bare word MachineDemo is also the script package and the start of the
# database's name, so each form a provider takes is matched on its own.
set -euo pipefail
d=${1:?dir}
[ ! -e "$d/.git" ] && [ -f "$d/project.json" ] && ! git -C "$d" ls-files --error-unmatch project.json >/dev/null 2>&1 || { echo "edge-build: give it a copy, not the tree in git" >&2; exit 2; }
find "$d" -type f \( -name '*.json' -o -name '*.py' \) -print0 | xargs -0 sed -i \
  -e 's/\[MachineDemo\]/[edge]/g' \
  -e 's/prov:MachineDemo:/prov:edge:/g' \
  -e 's/"name": "MachineDemo"/"name": "edge"/g' \
  -e 's/\xc2\xb7 MachineDemo \xc2\xb7/\xc2\xb7 edge \xc2\xb7/g' \
  -e 's/\\u00b7 MachineDemo \\u00b7/\\u00b7 edge \\u00b7/g'
sed -i 's/^PROVIDER = "MachineDemo"/PROVIDER = "edge"/' "$d/ignition/script-python/MachineDemo/plant/code.py"
left=$(grep -rlE '\[MachineDemo\]|prov:MachineDemo:' "$d" || true)
[ -z "$left" ] || { echo "edge-build: the Edge build still names the standard provider in:" >&2; echo "$left" >&2; exit 1; }
grep -q '^PROVIDER = "edge"' "$d/ignition/script-python/MachineDemo/plant/code.py" || { echo "edge-build: the Edge build did not rename PROVIDER" >&2; exit 1; }
# Anything else still saying MachineDemo in a view is a provider nobody has classified.
left=$(grep -rn 'MachineDemo' "$d" --include='*.json' | grep -v 'MachineDemo\.' | grep -v MachineDemoDB || true)
[ -z "$left" ] || { echo "edge-build: unclassified MachineDemo in the Edge build:" >&2; echo "$left" | cut -c1-200 >&2; exit 1; }
sed -i "s/\"title\": \"3D and CAD Demo v/\"title\": \"3D and CAD Demo (Edge) v/" "$d/project.json"
