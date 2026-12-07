#!/usr/bin/env bash
set -euo pipefail

# Run on a Mac with Git installed and authenticated access to the private repo.
# This creates a complete Git mirror (all refs visible to Git) and a portable bundle.
REPO_URL="${1:-https://github.com/qhkhrsq8ww-byte/petalya-rx.git}"
STAMP="$(date +%Y%m%d-%H%M%S)"
NAME="petalya-rx-backup-${STAMP}"

git clone --mirror "$REPO_URL" "${NAME}.git"
git --git-dir="${NAME}.git" bundle create "${NAME}.bundle" --all
git --git-dir="${NAME}.git" show-ref > "${NAME}-refs.txt"

echo
echo "Backup created:"
echo "  ${NAME}.git"
echo "  ${NAME}.bundle"
echo "  ${NAME}-refs.txt"
echo
echo "Keep these outside the new app repository. Verify the bundle with:"
echo "  git bundle verify ${NAME}.bundle"
