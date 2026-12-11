# Petalya App

A clean, private development home for Petalya.

## Current product baseline

- Sunflower visual lifecycle: 8 key stages.
- Plant posture: `flourishing`, `poised`, `resting`.
- Lifecycle and posture are independent dimensions.
- Sunflower uses one natural-reference lifecycle only; accumulated GDD is preferred, with a 119-day North Dakota regional calendar fallback.
- `poised` is the neutral/default posture when data is unavailable.
- Health trends must not be presented as diagnosis or as direct control over botanical lifecycle.
- Preserve approved artwork masters; never overwrite originals during asset integration.

## Repository status

This is an initialization scaffold, not a migration of the old `petalya-rx` codebase.
Legacy code and artwork must be reviewed before migration.

## Local development

Requires Node.js >=22.6 and pnpm 12.3.4.

```bash
pnpm install
pnpm dev
```

Quality checks:

```bash
pnpm typecheck
pnpm test
pnpm build
```
