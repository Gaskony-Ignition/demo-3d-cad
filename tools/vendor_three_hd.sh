#!/usr/bin/env bash
# Build project/.../lib/three-hd.min.js: the three.js addons the HD view of the
# 3D cell uses. three itself is not in it - the addons bind to the window.THREE
# that lib?f=three already loads - so the version here must match that file.
set -euo pipefail
THREE_VERSION=0.160.0
ESBUILD_VERSION=0.28.2
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$ROOT/project/com.inductiveautomation.webdev/resources/lib/three-hd.min.js"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
cd "$T"
npm init -y >/dev/null
npm install --no-audit --no-fund "three@$THREE_VERSION" "esbuild@$ESBUILD_VERSION" >/dev/null
cat > entry.js <<'JS'
export { EffectComposer } from './node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
export { RenderPass } from './node_modules/three/examples/jsm/postprocessing/RenderPass.js';
export { GTAOPass } from './node_modules/three/examples/jsm/postprocessing/GTAOPass.js';
export { OutputPass } from './node_modules/three/examples/jsm/postprocessing/OutputPass.js';
JS
echo 'module.exports = window.THREE;' > three-global.js
npx esbuild entry.js --bundle --minify --format=iife --global-name=THREE_HD \
  --alias:three=./three-global.js --legal-comments=none \
  --banner:js="/* three.js r160 addons (EffectComposer, RenderPass, GTAOPass, OutputPass). MIT, Copyright 2010-2023 Three.js Authors */" \
  --outfile="$OUT"
ls -l "$OUT"
