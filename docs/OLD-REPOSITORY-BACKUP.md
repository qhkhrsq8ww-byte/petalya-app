# Old repository backup

Run from a local Mac terminal after confirming GitHub authentication:

```bash
chmod +x scripts/backup-old-repo.sh
./scripts/backup-old-repo.sh
```

The mirror preserves Git objects and refs that Git can fetch, including branches and tags. The bundle is a portable Git backup.

Important: Git mirror/bundle does not include GitHub-only metadata such as pull-request discussions, reviews, issues, Actions logs/artifacts, repository settings, secrets, or branch protection. The old GitHub repository must remain intact and should only be archived after the new repository is verified. For a full operational archive, separately retain PR/issue exports and any required Actions artifacts/settings records.
