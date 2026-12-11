# Growth Lab — Phase 0 Progress

**Branch:** `docs/petalya-botanical-engine-v1.1`  
**Status:** Phase 0B procedural 3D prototype in progress  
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


## Progress update — 2026-12-10 (Phase 0B refinement)

### Botanical form and motion refinement

- Replaced the previous alternating two-sided leaf placement with a deterministic golden-angle (approximately 137.5°) phyllotaxis arrangement around the stem.
- Replaced ellipsoid leaf placeholders with a tapered, curved leaf silhouette and a visible central vein.
- Replaced the radial oval-petal placeholders with a narrower petal profile and a deterministic sunflower seed-disc point pattern (520 points).
- Added a bud-first / bloom transition so the green bud is shown before the flower opens.
- Added a very low-amplitude wind sway on a presentation-only group. It is driven by elapsed render time and a seed-derived phase; it does not mutate `evaluateGrowth` output or persisted state.
- Hardened `evaluateGrowth` so a non-finite age (including NaN) safely resolves to day zero; added regression assertions.

### Validation and remaining risks

- GitHub file updates were accepted and the files were fetched before editing; the latest three commits are recorded in the branch history.
- The connected GitHub workflow-run lookup returned no push runs for the latest test commit. Therefore typecheck, tests, and production build remain **unverified**; do not treat the workflow file's presence as a passing CI result.
- A pnpm lockfile is still absent. It must be generated by pnpm itself in a real Node/pnpm environment; it must not be hand-authored.
- The leaf silhouette, central vein, flower disc and petal geometry are still procedural approximations. They need visual comparison against licensed botanical references and browser rendering before being called botanically accurate.
- The current stem is still a constant-radius tube; stem taper, true petiole attachment, leaf serration/venation, involucre/bracts, head inclination, seed spirals at high fidelity, PBR/translucency, HDRI, and mobile performance remain open.


### CI verification update

- Draft PR #20 now has successful GitHub Actions runs for both `Growth Lab CI` and the repository's existing `Petalya quality checks`.
- Verified steps on the tested commit: pnpm install, TypeScript typecheck, Node test suite, production build, and production smoke test for the app/artwork routes.
- CI generated a real pnpm v9-format lockfile with the pinned pnpm 12.3.4 environment. The 1,333-line `pnpm-lock.yaml` is now committed to the feature branch.
- The PR workflow successfully generated and committed the lockfile, then passed `pnpm install --frozen-lockfile`. The final branch-head Growth Lab CI run is green: frozen install, typecheck, tests, and production build all passed. The repository's existing quality workflow also passed its production build and artwork-route smoke test. The workflow now uses read-only permissions and frozen-lockfile-only installation.


## Progress update — 2026-12-10 (organ geometry refinement)

- Replaced the constant-radius stem tube with a custom tapered tube following a curved centerline; radius narrows toward the upper stem.
- Leaf expansion now uses the growth evaluator's `leafUnfold` parameter, while leaf positions retain deterministic golden-angle phyllotaxis.
- Added a separate central-vein line geometry and increased leaf silhouette sampling.
- Increased seed-disc point density and added a distinct outer involucre/bract ring around the flower head.
- Added a small per-petal deterministic shape variation and a slightly inclined flower head to avoid a mechanically flat radial badge appearance.
- These are procedural visual hypotheses, not a botanical validation claim. The next pass must compare against licensed sunflower photographs/models and browser screenshots at representative ages.
- Change committed as `ce5878c`. CI for this new commit has not yet been checked.


## Progress update — 2026-12-10 (botanical reference correction and CI repair)

- Checked the actual Actions logs for commit `4b1a940`. Both Growth Lab CI and the repository quality workflow failed at TypeScript typecheck; the cause was using the intrinsic JSX `<line>` (SVG line element) with a Three.js geometry prop. Tests and production build were skipped as a consequence.
- Replaced that invalid JSX element with a thin Three.js tube mesh for the leaf midrib. This is a code-level correction; the new commit still requires CI confirmation.
- Corrected an important botanical modeling assumption: common sunflower stem leaves are alternate, not arranged in a golden-angle spiral. The stem leaves now alternate sides; golden-angle placement remains on the capitulum disk, where spiral phyllotaxis is documented.
- Changed the leaf outline toward a broad cordate/ovate form. Marginal serration and surface hair remain future fidelity work.
- Reference basis: Kew Plants of the World Online describes hairy leaves with toothed margins and long petioles, plus a capitulum with outer ray florets, inner spiral disc florets, and three rows of bracts. Cornell CALS describes 2–3 overlapping rows of tapered bracts. Sources: https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:119003-2/general-information and https://cals.cornell.edu/weed-science/weed-profiles/common-sunflower.
- This correction supersedes the earlier inaccurate description of golden-angle leaf placement along the stem. The prior preview was a visual approximation, not a botanically validated arrangement.
- Fix committed as `8c73bef`; CI is pending.


## Progress update — 2026-12-10 (capitulum organs, serrated leaves, translucent materials)

### Visual implementation
- Rebuilt the leaf silhouette as a broad ovate blade with repeated shallow marginal teeth. The midrib remains separate geometry; leaf material now uses a restrained physical transmission value, thickness, attenuation tint and sheen to approximate thin illuminated foliage.
- Replaced the single seed-disc point cloud with an instanced set of 420 individually modeled disc florets placed by deterministic golden-angle phyllotaxis. Each floret has a seed-derived-independent but fixed per-index size variation and is oriented outward from the receptacle.
- Added two staggered rings of ray florets and a separate outer involucre/bract layer, so the capitulum reads as distinct botanical organs rather than one brown sphere with yellow spokes.
- Added a subtle rear/side fill light to reveal leaf transmission and petal surface response.
- Added a `?day=N` query parameter to Growth Lab for repeatable browser review without changing the canonical growth evaluator or Garden state.

### Browser-render acceptance added
- Growth Lab CI now installs Chromium, starts the production Next.js server, and captures full-page browser screenshots for days 0, 12, 35, 60 and 80.
- The five PNGs are uploaded as the `growth-lab-browser-renders` Actions artifact. This makes the actual browser output inspectable for each CI run, alongside frozen install, typecheck, tests and production build.
- Important distinction: screenshot capture confirms that Chromium can navigate and render the page, but visual quality still requires inspecting the resulting artifacts. A screenshot is not a botanical accuracy or cross-device performance certification.

### Current validation
- Code commits: capitulum/leaf/material work `95ab690`, leaf centering `3a5310f`, age query support `377aec5`, browser screenshot workflow `23d5b5d`, instanced floret orientation/setup `a3a46f9`.
- CI is triggered by the latest changes. Do not mark the acceptance criteria complete until the latest run passes and its screenshot artifacts have been inspected.
- No final licensed reference model has been adopted; the procedural geometry remains a prototype. Leaf serration depth, trichomes, venation hierarchy, true ray-floret curvature, disc-floret maturity and PBR values still need reference review.


## Progress update — 2026-12-10 (asset shortlist + senescence + CI diagnosis)

### Asset research
- Added SUN-001 Tevy Sunflower v1: source page declares CC0 1.0, 1,880 tris / 1.1 MB at LOD0, plus 296-tri and 42-tri LODs; it describes a spiralled disc and wind sway/flutter data. Fixed v1 GLB URL is recorded in `docs/BOTANICAL-ASSET-LIBRARY.md`.
- Added SUN-003 Grab3D Sunflower Crop Stages: source page declares CC0 1.0, 18,439 tris / 1.3 MB, four stages from cotyledons to bloom. Useful as a stage-transition benchmark, not evidence of continuous growth.
- Added SUN-005 Innerscene Sunflower with Stem: source page declares CC0, GLB 8.1 MB with materials; secondary static visual benchmark.
- No binary has yet been downloaded, inspected, hashed, or imported. License claims remain source-page claims until the exact files and their provenance are audited.

### Growth Engine validation refinement
- Added `senescence` as an explicit deterministic output in `GrowthState`; the canonical state hash already incorporates the senescence curve.
- The 3D adapter now uses senescence to droop and age leaves, reduce their transmission, and shift foliage/petal colors and roughness.
- Fixed the late lifecycle render branch so a fading flower remains a mature flower/seed head rather than incorrectly switching back to a green bud when the bloom scalar declines.
- Added a regression test for monotonic senescence from peak bloom through day 80, plus bounded finite-state assertions.
- Corrected the disc receptacle orientation and floret proportions so the disk is in the same plane as the ray florets and the instanced tubular florets have a more plausible axial scale.

### Browser CI diagnosis
- Previous run `48490339622` confirmed install, typecheck, tests, build and Chromium install, but failed at production-server readiness; screenshot and artifact steps were skipped.
- Replaced the opaque readiness loop with a diagnostic server step that records the process PID, detects early exit, checks the Growth Lab route explicitly, and prints the Next.js server log on timeout/failure.
- The updated workflow captures five full-page Chromium screenshots and fails if any expected PNG is missing. Screenshots are uploaded as a downloadable artifact.
- Current run after this diagnostic workflow is still being validated. Do not mark browser acceptance complete until production route, screenshots, artifact upload and screenshot inspection all succeed.


### CI server-start root cause identified
- The first diagnostic run exposed the exact failure: `pnpm start -- --hostname ...` forwarded a literal `--` to Next.js, which treated it as the project directory and exited with “Invalid project directory ... /--hostname”.
- Fixed the command to `pnpm exec next start --hostname 127.0.0.1 --port 3000`.
- Added path filters so documentation-only asset inventory updates do not restart the browser acceptance workflow. Engine, Growth Lab, tests, package and workflow changes still trigger CI.
- Latest run `48491410704` has passed install, typecheck, tests and production build; Chromium installation is in progress at the time of this note. Browser startup and screenshot/artifact acceptance remain unverified.


### First real browser screenshot inspection — 2026-12-10
- Run `48491410704` completed successfully: frozen install, typecheck, tests, production build, Chromium install, production route HTTP 200, five Chromium screenshots and artifact upload all passed.
- Artifact `growth-lab-browser-renders` (`16374223625`) contained `growth-lab-day-0.png`, `day-12.png`, `day-35.png`, `day-60.png`, and `day-80.png`. The images were downloaded and inspected, not merely inferred from the CI status.
- Visual inspection found a serious geometry issue that code compilation could not catch: the flower-disc cylinder had a depth scale of 1 instead of 0.17, creating an oversized vertical brown spike through the flower head. Corrected the receptacle scale to a uniform 0.17.
- Added a visible seed state before emergence, a smooth emergence parameter, and monotonic-emergence regression tests. The seed-to-sprout transition is now represented instead of rendering a tiny bare stem from day zero.
- Disc florets and receptacle now darken toward mature seed-head tones as senescence progresses.
- The five-screenshot CI acceptance is retained. The latest code changes have a new CI run in progress; do not reuse the previous screenshots as proof of the corrected geometry. Reinspect the new five-image artifact after that run passes.


### Second browser inspection — seed state and flower-disc correction
- Run `48491792733` passed the complete pipeline, including five new Chromium screenshots and artifact upload (`16374852344`).
- Inspected all five images. The day-0 state now shows a planted seed rather than a bare stem; the flower-head vertical spike is gone and the bloom silhouette is readable.
- The screenshot exposed a second organ-layering issue: the green receptacle sphere overlapped the brown disc, leaving only a narrow brown rim. Raised the receptacle disk and instanced florets to the top surface and made the receptacle darken with senescence.
- The next CI run must regenerate and inspect the screenshots again; the current v2 artifact predates this last disc-depth correction.


### Third browser inspection — current acceptance pass
- Latest geometry correction passed full CI on run `48492183840`: install, TypeScript, tests, production build, Chromium installation, production route response, five screenshots and artifact upload all succeeded.
- Artifact `growth-lab-browser-renders` (`16375795580`) was downloaded and all five PNGs were inspected.
- The flower center now reads as a brown seed disc rather than a green receptacle with a narrow brown rim; the day-80 center darkens toward mature seed-head color.
- The day-0 seed and day-12 seedling, day-35 bud, day-60 bloom and day-80 mature head all render in Chromium at the intended day values.
- This is a passing functional/browser baseline for the Growth Lab prototype, not final art acceptance. The plant is still simplified procedural geometry; fine botanical morphology, realistic leaf translucency, true ray-floret curvature, mature seed-head detail and seed-to-seed visual richness remain future refinement.
- CI workflow: `48492183840`; browser render artifact: `16375795580`.



### Tevy binary audit completed
- Pinned Tevy Sunflower v1 LOD0 was downloaded and parsed in CI. The file is 1,102,516 bytes; SHA-256 `e820b5dd445f4e3a5dde404d0611ed212a0320eae26521f3ae3d6908d9f52d98`.
- Actual structure: one node / one mesh named `single`, two primitives, two materials and four embedded KTX2 images. Required GLB extensions are Meshopt compression, mesh quantization and KTX2.
- Custom vertex attribute `_WIND` is present. Foliage uses alpha-mask material. The model is a merged static whole plant, not an organ-rigged growth asset; stem, leaves and flower parts cannot be independently controlled by node visibility.
- Decision: retain as a lightweight appearance/material/wind benchmark only. Do not make it the canonical plant or replace the procedural lifecycle engine.
- Audit artifact: run `48493369523`, artifact `16375811444`. Browser acceptance and the asset download/GLB parse step all succeeded.
- Added a Tevy benchmark renderer in Growth Lab using MeshoptDecoder + KTX2Loader, with a dedicated browser screenshot route. This final renderer change has a new CI run pending; do not claim the Tevy browser render is visually accepted until its screenshot artifact is inspected.


## Progress update — 2026-12-10 (four-core integration)

### Four core boundaries

1. **Growth Clock** — maps an immutable `plantedAt` instant and an explicit `observedAt` instant to a whole-day age. It has no timer, no hidden wall-clock read, and reconstructs the correct age after the app has been offline.
2. **Deterministic Growth Engine** — `evaluateGrowth({ seed, ageDays })` remains a pure, replayable species/lifecycle evaluator. The 80-day sunflower curve remains a lab fixture only.
3. **Botanical Model Generator** — the current procedural sunflower geometry is the first generator prototype. Tevy is retained only as a merged whole-plant appearance/material/wind benchmark; it cannot provide independently growing organs.
4. **Three.js Renderer** — R3F consumes generated geometry/state and adds presentation-only wind. Render-time motion must never mutate canonical growth state.

### Growth Clock implementation

- Added `src/botanical/core/clock.ts` with `resolveGrowthAgeDays` and `evaluateGrowthClock`.
- Age is calculated from absolute instants in fixed 24-hour intervals, not local calendar midnight; this avoids device-timezone changes moving a plant backward or forward.
- Future planting instants clamp to day zero; invalid timestamps throw a clear `RangeError`.
- Added `tests/growth-clock.test.mjs` for exact day boundaries, deterministic replay, future timestamps, invalid inputs, and Date/epoch support.
- This is a standalone clock primitive. It has not been wired into Garden or persisted state, and it does not decide species lifecycle duration.

### Tevy benchmark and artifact correction

- Latest verified code commit before this update: `db281cd9fe645e4e59a88686b33a52a0c6b2073f`.
- CI run `48494081247` passed the full pipeline, including the production Chromium screenshot step.
- Downloaded and inspected its artifact. The five procedural day screenshots and Tevy source audit were present.
- Found an artifact packaging omission: the workflow captured `growth-lab-tevy-day-60.png` but the upload glob did not include that filename. Updated `.github/workflows/growth-lab-ci.yml` to include `artifacts/growth-lab-tevy-day-*.png`.
- The screenshot itself therefore has not yet been visually inspected from an artifact. The next successful run must include it; only then can the Tevy browser-render acceptance be closed.

### Current validation status

- The previous commit's typecheck, test, build, production route and five procedural browser renders passed.
- The new Growth Clock and tests are committed; the new workflow run is pending and must pass before this slice is accepted.
- No Garden integration, lifecycle-duration change, or PR merge was performed.


## Progress update — 2026-12-10 (four-stage asset verified; clock-to-engine connected)

### Grab3D binary audit — passed

- Growth Lab CI run `48495269709` passed every step: frozen install, Tevy and Grab3D asset downloads/inspection, typecheck, tests, production build, Chromium install, production route, browser screenshots and artifact upload.
- Grab3D source API returned the official model record and fixed GLB URL. Actual file: 1,330,880 bytes, GLB 2.0, 18,439 triangles, 1K PBR textures, SHA-256 `22d15ffb1f695bde563a3e47941db25d7b65ca715ba7744a6059774170bd3ef1`.
- The GLB contains a root plus four separately named stage nodes and four distinct whole-plant meshes/materials. The four stages can be switched independently by node visibility.
- Origin metadata says procedural geometry, `aiContent=false`, `aiAssistedCode=true`. Source declares CC0-1.0.
- Important boundary: these are four separate static whole-plant stage meshes, not independently rigged organs. This asset can benchmark four silhouette checkpoints, not continuous growth.

### Four-core data flow now connected

- Added `src/botanical/core/plant.ts` with `evaluatePlantAt({ seed, plantedAt, observedAt })`.
- It calls Growth Clock to derive whole-day age, then passes that age and the stable seed to the pure Growth Engine. No timers, persistence, renderer or hidden current-time dependency.
- Added tests for offline return/reconstruction and stable plant identity variation. A plant closed for several days is reconstructed directly at the current age; no background animation loop is required.
- Added `Grab3DBenchmark3D.tsx`: loads the exact audit-verified stage GLB locally and toggles one of the four whole-plant nodes.
- Growth Lab now has a third renderer mode for the four-stage asset, with explicit stage selection and URL query support.
- CI now captures a Grab3D stage-4 production Chromium screenshot as a visual acceptance artifact.
- Tevy renderer now computes model bounds and normalizes scale/ground alignment. Previous screenshot showed the Tevy model occupying too little of the frame; this correction needs new screenshot inspection.

### Validation boundary

- The verified run above predates the new Grab3D renderer, clock-to-engine adapter, Tevy fit correction and expanded screenshot. Their CI is pending and must be checked before calling this slice complete.
- Garden remains untouched. No product lifecycle duration or persistence policy has been changed.


## Progress update — 2026-12-11 (product-contract alignment)

### Seed-level development rate
- Added deterministic `devRate` derived from `seed + ":dev-rate"`, bounded to 0.92–1.08.
- Biological age now applies `ageDays × environment pace × devRate` in the canonical lab-curve domain.
- The value is exposed in `GrowthState.variation.devRate` and included in the canonical state hash.
- Added a five-seed same-day regression test around the flowering transition. The test asserts deterministic replay and a flower-openness spread above 0.25.

### Species definition and injected phenology
- Added `SpeciesDefinition` with lifeform, version, lifecycle metadata, stage boundaries, phenology curves, morphology and organ-archetype identifiers.
- Registered the sunflower as `helianthus-annuus@1.0.0`.
- Moved the five current lab-stage boundaries and the principal emergence / vegetative / bud / bloom / senescence curves into the sunflower definition.
- `evaluateGrowth` now accepts an injected species definition; `describePlantOrgans` accepts injected sunflower morphology. This is the first seam for a registry, not yet a completed multi-archetype plant engine: the organ builder still contains sunflower-specific stem, root, leaf and capitulum construction.

### Product cycle mapping
- Preserved the 80-day diagnostic curve as `lab-fixture` only.
- Added explicit `virtual-cycle` (35 days) and `natural-reference` (85 days) input scales. Both map onto the same canonical 80-day curve; product reconstruction defaults to the 35-day virtual cycle.
- The 85-day value is a selectable natural-reference calibration scale, not a second concurrent clock.
- Current stage boundaries remain lab-curve calibration points. Their exact product-day equivalents must be reviewed against the approved eight visual milestones / six logical-stage contract before Garden integration.

### Clock policy decision for the engine baseline
- The current clock is explicitly defined as **24 elapsed hours from the planting instant**, not a user-local calendar day.
- Added a regression case crossing a daylight-saving UTC-offset change. A future local-calendar-day policy must persist an IANA timezone and use a separately versioned clock mode; do not silently reinterpret existing timestamps.

### Validation
- Automated validation is being re-run on the latest branch head. Earlier runs exposed TypeScript issues from broadening stage IDs and incomplete organ output wiring; those issues have been corrected in follow-up commits. Do not mark this slice complete until the latest Growth Lab CI and repository quality checks pass.


## Progress update — 2026-12-11 (artifact inspection + organ registry seam)

### Browser artifact inspection
- Growth Lab CI run `48683029157` completed successfully and uploaded artifact `growth-lab-browser-renders-and-asset-audit` (`16472143686`).
- The artifact contains five Growth Lab day captures, six rhythm-profile captures, six engine/art captures, six organ-rig captures, eight-stage botanical art references, and the audited Tevy / Grab3D GLBs plus inspection JSON.
- Visual inspection confirmed that the Growth Lab's eight-stage and three-posture reference galleries are present. The rhythm-profile captures are distinct.
- Inspection also found a capture defect: all six `growth-engine-day-*.png` files were byte-identical and showed the default day 55. `EngineDemo` did not read its `?day=N` query parameter even though the CI loop supplied it.
- Added URL day hydration to `EngineDemo`, and added a CI SHA-256 uniqueness assertion for the six engine-day images so a repeated screenshot fails the workflow rather than silently passing.

### Organ archetype registry seam
- Added `OrganArchetypeRegistry` with duplicate-ID rejection, explicit unknown-archetype errors, and composition from the species' `organArchetypes` list.
- Registered the four sunflower archetype IDs: `herbaceous-stem`, `alternate-leaves`, `taproot-system`, and `capitulum`.
- The public `describePlantOrgans(growth, species)` now dispatches through this registry.
- Important limitation: the first pass uses a lazily computed compatibility model behind four organ-family adapters. It preserves current sunflower geometry and computes that compatibility model once per evaluation, but the underlying organ algorithms are not yet extracted into fully independent builders. Do not claim the multi-species organ engine is complete.
- Added tests for registry registration, duplicate IDs, unknown IDs, and dispatch. Existing organ continuity and deterministic tests remain in place.

### Current validation
- The latest code and workflow changes are committed on `work/engine-demos`; Growth Lab CI and Petalya quality checks are running for the latest branch head.
- Do not call the screenshot correction or registry slice accepted until those latest runs complete successfully and the regenerated artifact confirms six distinct engine-day renders.
- The next implementation step is to extract each organ-family algorithm from the compatibility builder into independent builders, then add a daisy species definition that reuses only the appropriate archetypes.


## Focus reset — sunflower-only engine completion (2026-12-11)

Product direction: pause multi-species expansion. Do not add daisy or spend the next milestone extracting generic species builders. The sunflower is the sole reference implementation until its full lifecycle and rhythm response are stable end-to-end.

### Verified browser artifact findings
- Growth Lab CI run `48685862547` completed successfully and produced artifact `16475015571`.
- The six `growth-engine-day-*.png` captures are now byte-distinct and visibly show different stages (days 12, 35, 55, 60, 72, 80).
- A second capture defect was found in the same artifact: all six `growth-rig-day-*.png` files were byte-identical. `RigDemo` did not hydrate the `?day=N` query parameter.
- Added requested-day hydration to `app/dev/growth-rig/RigDemo.tsx` and a CI SHA-256 uniqueness assertion for both engine and rig render families.
- The old capture artifact is useful as a before/after baseline, but the rig images from it are not valid stage evidence.

### Engine quality work
- Added regression tests for stable per-organ identity across age and rhythm changes.
- Added continuity checks for leaf length/droop, flower openness/head droop, and small rhythm deltas at multiple lifecycle ages.
- Existing coverage continues to exercise seed determinism, 80-day fixture bounds, 35/85-day time-scale mapping, stage order, rhythm extremes, root/leaf/stem/flower organ progression, and the 24-hour replay clock.
- The archetype registry is retained as a thin internal seam, but further multi-species extraction is explicitly paused. Keep work focused on sunflower's actual morphology and lifecycle.

### Current validation
- Latest branch head: `23bf0be14e0435dcbed3b09b1d1c320a1d971cdc`.
- New Growth Lab CI and quality-check runs have been queued for the rig capture fix and continuity tests. Do not mark these changes validated until both latest-head runs complete successfully and the refreshed artifact contains six distinct images in both capture families.
