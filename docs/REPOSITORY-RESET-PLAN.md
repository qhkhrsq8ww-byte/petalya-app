# Repository reset and migration policy

## Source of truth

- This repository is the new implementation home.
- `petalya-rx` remains the historical source repository until the new repository is verified.
- Do not bulk-copy old branches or merge old pull requests into this repository.
- Migrate only reviewed files, assets, and product-neutral foundations.

## Frozen product contract

- Eight sunflower visual key stages: germination, emergence, leaf-development, stem-elongation, bud-formation, blooming, seed-development, maturation.
- Three postures: flourishing, poised, resting.
- `poised` is the neutral/default state when data is unavailable.
- Posture is independent from lifecycle and must not alter lifecycle progression.
- 35-day virtual and 85-day natural-reference cycles apply only to sunflower.
- Preserve original artwork masters and source files.

## Migration gates

1. Inventory source branches, pull requests, assets, and current app routes.
2. Verify artwork provenance, dimensions, transparency, and naming.
3. Audit reusable code against the frozen product contract.
4. Migrate one vertical slice at a time.
5. Run typecheck, tests, and production build after each slice.
6. Review in a pull request; do not commit experimental work directly to `main`.

## Explicitly excluded from first migration

- Legacy four-state vocabulary (`balanced`, `needs-care`).
- Components that conflate lifecycle stage with health posture.
- Unverified placeholder artwork.
- Duplicate or abandoned demo routes.
- Synthetic data presented as real health-service data.
