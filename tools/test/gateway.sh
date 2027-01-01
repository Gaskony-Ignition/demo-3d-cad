#!/usr/bin/env bash
# A throwaway Ignition gateway holding this project, for the test suites.
#
#   tools/test/gateway.sh up [standard|edge] [<zip>]   start it; prints its URL
#   tools/test/gateway.sh deploy                       copy project/ in again and restart it
#   tools/test/gateway.sh zip [<zip>]                  the project as a zip to import by hand; prints its path
#   tools/test/gateway.sh published <version> <standard|edge>   fetch a released zip; prints its path
#   tools/test/gateway.sh down                         remove it and its data
#
# Without a zip the working tree's project/ is used (standard), or the Edge build
# made from it by tools/package.sh. One gateway at a time, or one for each
# $TEST_SLOT. The admin password is
# generated into tools/test/.gateway/, which git ignores; nothing prints it.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
IMAGE=${IGNITION_IMAGE:-inductiveautomation/ignition:8.3.10}
# $TEST_SLOT, a number, gives a second gateway beside the first: its own name, port and password.
SLOT=${TEST_SLOT:-}
NAME=machinehmi-test${SLOT:+-$SLOT}
PORT=${TEST_PORT:-$((8588 + ${SLOT:-0}))}
STATE=tools/test/.gateway${SLOT:+-$SLOT}
DATA=/usr/local/bin/ignition/data

project_name() { [ "$1" = edge ] && echo Edge || echo Machine_HMI_Demo; }

# Unzip or copy the project into a clean folder, $src.
gather() {
  local edition=$1 zip=${2:-}; src=$(mktemp -d)
  if [ -n "$zip" ]; then unzip -q "$zip" -d "$src"; else git ls-files -z project | xargs -0 cp --parents -t "$src" && mv "$src/project" "$src/p" && mv "$src/p/"* "$src/" && rm -r "$src/p"; fi
  if [ "$edition" = edge ] && [ -z "$zip" ]; then tools/edge-build.sh "$src"; fi
  # A route the suites use to call the script library and set tags. It exists on
  # this gateway only: it is not under project/, so no package can hold it.
  cp -r tools/test/rig/testrig "$src/com.inductiveautomation.webdev/resources/testrig"
  chmod -R a+rX "$src"
}

# Swap it into the data volume.
load() {
  local edition=$1 src; gather "$edition" "${2:-}"
  local p; p=$(project_name "$edition")
  docker run --rm -u 0 --entrypoint bash -v "$NAME-data:$DATA" -v "$src:/src:ro" "$IMAGE" -c "
    rm -rf '$DATA/projects/$p' && mkdir -p '$DATA/projects/$p' && cp -r /src/. '$DATA/projects/$p/' &&
    chown -R ignition:ignition '$DATA/projects'"
  rm -rf "$src"
}

wait_running() {
  for _ in $(seq 120); do
    if curl -fs "http://localhost:$PORT/StatusPing" 2>/dev/null | grep -q RUNNING &&
       curl -fs "http://localhost:$PORT/system/webdev/$(cat $STATE/project)/admin?cmd=version" 2>/dev/null | grep -q '"ok"'; then return 0; fi
    sleep 1
  done
  echo "gateway: not running the project after 120 s" >&2; docker logs $NAME 2>&1 | grep -vE '\|\s+at ' | tail -60 >&2; curl -s "http://localhost:$PORT/system/webdev/$(cat $STATE/project)/admin?cmd=version" | head -c 1000 >&2; return 1
}

case "${1:-}" in
  up)
    edition=${2:-standard}; zip=${3:-}
    if docker inspect $NAME >/dev/null 2>&1; then echo "gateway: $NAME already exists; run 'down' first" >&2; exit 1; fi
    mkdir -p $STATE; chmod 700 $STATE
    (umask 077; printf 'GATEWAY_ADMIN_USERNAME=admin\nGATEWAY_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)" > $STATE/env)
    project_name "$edition" > $STATE/project; echo "$edition" > $STATE/edition
    load "$edition" "$zip"
    docker run -d --name $NAME -p "$PORT:8088" -v "$NAME-data:$DATA" --env-file $STATE/env \
      -e ACCEPT_IGNITION_EULA=Y -e IGNITION_EDITION="$edition" -e DISABLE_QUICKSTART=true -e MALLOC_ARENA_MAX=2 \
      --memory 4g "$IMAGE" -n "$NAME" -m 2048 >/dev/null
    wait_running
    if [ "$edition" = edge ]; then
      # Edge starts on Vision. What a person sets under Config, Platform, Ignition Edge,
      # Visualization Module; docs/EDGE.md.
      docker stop $NAME >/dev/null
      docker run --rm -u 0 --entrypoint sed -v "$NAME-data:$DATA" "$IMAGE" -i 's/"visualizationName": "VISION"/"visualizationName": "PERSPECTIVE"/' \
        "$DATA/config/resources/core/ignition/edge-system-properties/config.json"
      docker start $NAME >/dev/null; wait_running
    fi
    echo "http://localhost:$PORT" ;;
  deploy)
    docker stop $NAME >/dev/null; load "$(cat $STATE/edition)" "${2:-}"; docker start $NAME >/dev/null; wait_running ;;
  zip)
    gather "$(cat $STATE/edition)" "${2:-}"; rm -f $STATE/import.zip
    (cd "$src" && zip -qr - .) > $STATE/import.zip; rm -rf "$src"; echo "$PWD/$STATE/import.zip" ;;
  published)
    case $2 in 1.19.*) f=Machine_HMI_Demo v= ;; *) f=3D_CAD_Demo v=v ;; esac   # the zips were renamed after 1.19
    f=$f$([ "$3" != edge ] || echo _Edge)-$v$2.zip; to=tools/test/.published; mkdir -p $to
    [ -s "$to/$f" ] || { curl -fsSL -o "$to/$f.part" "https://github.com/Gaskony-Ignition/demo-3d-cad/releases/download/v$2/$f" && mv "$to/$f.part" "$to/$f"; }
    grep -E "  $f\$" tools/test/published.sha256 | (cd $to && sha256sum -c --quiet - >&2)
    echo "$PWD/$to/$f" ;;
  down)
    docker rm -f $NAME >/dev/null 2>&1 || true; docker volume rm "$NAME-data" >/dev/null 2>&1 || true; rm -rf $STATE ;;
  *) sed -n '2,12p' "${BASH_SOURCE[0]}"; exit 2 ;;
esac
