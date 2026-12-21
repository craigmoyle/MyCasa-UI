#!/usr/bin/env bash
# Builds linux-all-casaos-<version>.tar.gz (same layout as the upstream UI release asset).
# Needs Node 20 + corepack. Local run, as in CI:
#   docker run --rm -v "$PWD":/app -w /app node:20 bash release/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION=$(tr -d '[:space:]' < release/VERSION)
OUT="release/linux-all-casaos-${VERSION}.tar.gz"

corepack enable
corepack prepare pnpm@9.0.6 --activate
pnpm install --frozen-lockfile
pnpm exec vitest run

rm -rf build
pnpm build

# Same modes as upstream: files 644, dirs 755.
find build -type d -exec chmod 755 {} +
find build -type f -exec chmod 644 {} +

# Installer extracts as root; do not leak the builder's uid into the target.
tar --sort=name --owner=0 --group=0 --numeric-owner -czf "$OUT" build
(cd release && sha256sum "$(basename "$OUT")" > "$(basename "$OUT").sha256")
echo "built $OUT"
