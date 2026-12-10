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

## Progress update — 2026-12-10 (Phase 0B)

### Procedural 3D scene added

- Added `three@^0.185.1` and `@react-three/fiber@^9.8.2` (stable R3F 9 line; React 19 compatible).
- Added `@types/three@^0.185.4`, aligned to the Three.js 0.185 minor line.
- Replaced the SVG diagnostic in the Growth Lab with a client-only R3F canvas.
- The scene currently constructs a stem tube, parameterized leaves, a bud / radial petal head, soil disc, fixed camera, and basic studio lighting.
- The same pure `evaluateGrowth(seed, day)` contract drives both the inspector and 3D scene.
- Added `.github/workflows/growth-lab-ci.yml` for typecheck, tests, and production build.

### Current limitations

- The plant is still a procedural geometry placeholder, not a botanically validated sunflower asset. Leaf phyllotaxis, petal shape, head angle, stem taper, and growth proportions need reference-based correction.
- R3F dependencies are declared, but no pnpm lockfile has yet been generated/committed.
- The CI workflow file is committed; no workflow run is visible for its latest commit in the connected GitHub run lookup, so automated validation is not yet confirmed.
- `@nbot/flowers` remains uninstalled. npm listing metadata confirms v1.2.0, MIT, and sunflower-related tags, but the package README/API and actual sunflower export are not yet inspected. Do not build an adapter against guessed APIs.

### Next work queue

1. Establish a committed pnpm lockfile and get CI green.
2. Inspect the published `@nbot/flowers@1.2.0` package contents and run an isolated API/seed reproducibility spike.
3. Replace approximate leaf and flower geometry using a botanically checked sunflower reference / licensed asset.
4. Add screenshot or render snapshots for day 0, 12, 35, 60, and 80 and compare same-seed output.
5. Add wind as a separate deterministic low-amplitude presentation layer; it must not mutate canonical growth state.
