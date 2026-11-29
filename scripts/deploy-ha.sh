#!/usr/bin/env bash
# Copies dist/ to Home Assistant's /config/www/apartment-3d-card (manual install, served as /local/apartment-3d-card/).
# Usage: scripts/deploy-ha.sh [user@host]   (default root@192.168.0.219, via the SSH add-on)
set -euo pipefail
HOST="${1:-root@192.168.0.219}"
DIR=/config/www/apartment-3d-card
cd "$(dirname "$0")/.."
VER=$(grep -oP "A3D_VERSION = '\K[^']+" dist/apartment-3d-card.js)
ssh "$HOST" "mkdir -p $DIR && cd $DIR && for f in apartment-3d-card.js scene.html; do [ -f \$f ] && cp \$f \$f.bak; done; true"
scp dist/apartment-3d-card.js dist/scene.html dist/three.min.js dist/OrbitControls.js "$HOST:$DIR/"
echo "Deployed v$VER. Set the dashboard resource to /local/apartment-3d-card/apartment-3d-card.js?v=$VER"
