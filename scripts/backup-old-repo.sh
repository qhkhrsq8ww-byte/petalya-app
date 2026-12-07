#!/usr/bin/env bash
set -euo pipefail

# Run from any directory on a Mac with Git and authenticated GitHub access.
REPO_URL="${1:-https://github.com/qhkhrsq8ww-byte/petalya-rx.git}"
STAMP="$(date +%Y%m%d-%H%M%S)"
NAME="petalya-rx-backup-${STAMP}"
BACKUP_ROOT="${PETALYA_BACKUP_DIR:-"$HOME/Backups/petalya-rx"}"
MIRROR_PATH="${BACKUP_ROOT}/${NAME}.git"
BUNDLE_PATH="${BACKUP_ROOT}/${NAME}.bundle"
REFS_PATH="${BACKUP_ROOT}/${NAME}-refs.txt"

mkdir -p "$BACKUP_ROOT"

git clone --mirror "$REPO_URL" "$MIRROR_PATH"

# Fetch Git LFS objects too when Git LFS is installed and the repository uses it.
if command -v git-lfs >/dev/null 2>&1; then
  git --git-dir="$MIRROR_PATH" lfs fetch --all
fi

git --git-dir="$MIRROR_PATH" bundle create "$BUNDLE_PATH" --all
git --git-dir="$MIRROR_PATH" show-ref > "$REFS_PATH"
git bundle verify "$BUNDLE_PATH"

echo
echo "Backup created and bundle verified:"
echo "  $MIRROR_PATH"
echo "  $BUNDLE_PATH"
echo "  $REFS_PATH"
echo
echo "GitHub-only metadata remains on the original repository."
