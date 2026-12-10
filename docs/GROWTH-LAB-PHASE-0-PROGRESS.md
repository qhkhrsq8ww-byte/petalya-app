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
