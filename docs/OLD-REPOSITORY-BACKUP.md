# Old repository backup

Run from the new repository checkout on a Mac with Git, authenticated GitHub access, and (if used by the old repository) Git LFS installed:

```bash
chmod +x scripts/backup-old-repo.sh
./scripts/backup-old-repo.sh
```

By default, the backup is written outside the working repository to `~/Backups/petalya-rx/`. To choose another location:

```bash
PETALYA_BACKUP_DIR="/path/to/secure-backup" ./scripts/backup-old-repo.sh
```

The script creates a bare Git mirror, a portable Git bundle, and a refs inventory; it verifies the bundle before reporting success. If Git LFS is installed, it also fetches all LFS objects into the mirror.

Git mirror/bundle does not include GitHub-only metadata such as pull-request discussions, reviews, issues, Actions logs/artifacts, repository settings, secrets, or branch protection. Keep the original `petalya-rx` GitHub repository intact; it remains the authoritative archive for that metadata and should only be archived after the new repository and backup have been verified. Do not upload private backup artifacts into the new app repository.
