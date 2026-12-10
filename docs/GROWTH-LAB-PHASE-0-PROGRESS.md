# Growth Lab — Phase 0 Progress

**Branch:** `docs/petalya-botanical-engine-v1.1`  
**Status:** Phase 0A scaffold in progress  
**Scope:** isolated developer route; no Garden integration

## Baseline inspection

- Next.js 16 / React 19 / TypeScript; pnpm 12.3.4.
- Current package manifest does not include Three.js or React Three Fiber.
- Existing quality scripts: `pnpm typecheck`, `pnpm test`, `pnpm build`.
- The checked branch has no `pnpm-lock.yaml` at the repository root at inspection time.
- The home page currently renders the legacy Figma Make demo through `app/page.tsx`.

## First implementation slice

- Add an isolated `/dev/growth-lab` route.
- Add a deterministic, renderer-independent growth evaluator with seed hashing and Mulberry32.
- Add a day scrubber, seed input, stage readout, and organ parameter diagnostics.
- Add repeatability and boundary tests.

## Explicit limits

- The current preview is a temporary SVG diagnostic, not the approved 3D renderer or final botanical artwork.
- The 80-day lifecycle is a lab-only fixture based on the technical proposal. It does not replace the Garden's 35-day virtual / 85-day natural-reference product baseline.
- No external asset has been downloaded or committed in this slice.
- No Garden, existing plant artwork, account, storage, or health-data behavior is changed.

## Next steps

1. Run typecheck and tests in a local checkout / CI.
2. Add Three.js + R3F using the repository's package manager and generate a real lockfile.
3. Replace the SVG diagnostic with a dedicated R3F scene while preserving the same pure growth contract.
4. Run the first `@nbot/flowers` API spike and record the exact package version, API, license, and seed reproducibility.

## Progress update — 2026-12-10

The first implementation slice is now committed on this branch:

- `app/dev/growth-lab/page.tsx` and `GrowthLab.tsx`: isolated interactive day scrubber, seed input, stage and parameter diagnostics.
- `src/botanical/core/growth.ts`: pure evaluator, lab-only 80-day fixture, deterministic FNV-style seed hash and Mulberry32 parameter streams.
- `tests/growth-engine.test.mjs`: repeatability, seed variation, age bounds, stage and PRNG tests.
- The test file is placed under the existing `tests/*.test.mjs` glob.

The initial preview is deliberately a lightweight SVG diagnostic so the domain contract can be exercised before adding a 3D dependency. It must not be used as evidence of final visual quality.

### Generator package research

The npm search listing currently identifies `@nbot/flowers` version `1.2.0`, MIT, with deterministic botanical flower generation and SVG / Three.js rendering; its package tags include sunflower. The listing does not expose enough of the package README/API to safely write an integration adapter. Therefore it remains a candidate, not an installed dependency. Next verification must inspect the exact published tarball/README and test whether a sunflower preset is actually exported and whether same-seed output is byte-/geometry-stable.

Source checked: https://www.npmjs.com/package/@nbot/flowers

### Validation status

- GitHub file writes and subsequent fetch verification: complete.
- Automated typecheck / test / production build: not run in this environment.
- 3D dependency install and lockfile generation: pending a package-manager execution environment.
- External botanical asset downloads: not started; no unverified binaries committed.
