# Sunflower Source-Art Registration Audit v1

Date: 2026-12-11  
Branch: `docs/petalya-botanical-engine-v1.1`  
Calibration sample: stage 06 blooming master, GDD 1749, poised  
Status: **partial registration pass; topology and per-organ cutout handoff remain blocked**

## 1. What already exists

The branch already contains three distinct artwork families:

1. **Eight lifecycle master illustrations** — the round-2 final report records the approved 01–08 full-plant PNGs as 1200×1500 RGBA. The continuity audit also documents the underlying stage artwork registration as 960×1280 before the review-canvas composition. These are full compositions, not independently transformable organs.
2. **Late-stage grouped layers** — 05 and 06 each have three broad full-canvas groups; 07 and 08 have four. The groups are useful as paint-under / stage-specific composite layers, but they are not leaf-, petiole-, stem-joint-, or flower-organ cutouts. They cannot be treated as one independently movable organ each.
3. **Three whole-plant posture references** — flourishing, poised, and resting are separate 1200×1404 PNGs. They are useful whole-plant visual targets. They are not per-organ cutouts and require their own registration measurement; do not reuse the lifecycle-stage transform below.

The source artwork is preserved. This audit does not alter the master images or any production Garden assets.

## 2. Stage 06 source-to-rig calibration

The continuity audit records approximate stage-06 source landmarks on the 960×1280 artwork:
- plant base: (454, 1268);
- main peduncle attachment: (480, 399);
- upper main-stem axis: (471, 430);
- lateral branch origin: (443, 573);
- lateral flower-head center: (306, 375).

The matching rig pose is GDD 1749 / poised. Its canvas is 1024×1024, Y-down, with the base anchor at (512, 900) and peduncle anchor at approximately (507.010, 331.274).

A **uniform similarity transform** fitted to the base and peduncle anchors is recorded in:

`assets-src/botanical/sunflower/SUN-004-watercolor-stage-06-registration-v1/registration.json`

| Parameter | Calibrated value |
|---|---:|
| Uniform scale | 0.6541924212 |
| Rotation | -0.0386835394 rad (-2.2164°) |
| Translation X | 183.1382213 px |
| Translation Y | 82.5908590 px |

The transform preserves aspect ratio; it does not independently stretch X and Y. The full source canvas projects inside the rig canvas, with the plant base aligned to the ground registration.

### Landmark validation

| Source landmark | Rig target | Residual |
|---|---|---:|
| Plant base (fit) | `plant.base` | <0.01 px |
| Main peduncle (fit) | `flower.head.peduncle` | <0.01 px |
| Upper main-stem axis (validation) | `stem.node.11` | 8.17 px |

The upper-stem validation point is within the provisional 10 px tolerance. This is sufficient to establish a first registration hypothesis, not a production pivot manifest: source measurements in the continuity audit are approximate.

Run the check against an exported rig bundle:

```bash
pnpm validate:sunflower-art-registration -- <rig-poses.json> <registration.json>
```

The command reports `partial` when the measured source artwork contains structures not represented by the current engine. It deliberately does not turn those missing structures into a false pass.

## 3. Blocking topology mismatch: lateral branch

The stage-06 artwork contains a clear lateral branch and a secondary flower head. The current engine pose exports roots, stem segments, cotyledons, true leaves, one terminal flower head, bracts, ray florets and disc florets; it has **no dedicated lateral branch or lateral flower-head organ**.

After applying the stage-06 registration transform:
- the source lateral-branch origin (443, 573) maps to approximately (487.23, 445.95);
- the nearest current leaf attachment is about 21.26 px away;
- the source lateral flower-head center (306, 375) maps to approximately (392.66, 319.99), with no matching engine organ or anchor.

This is not a cutout-pivot problem. It is missing botanical topology. Do not force the side branch onto a leaf anchor, and do not distort the main stem or leaf positions to hide the mismatch.

### Required engine addition

Add a species/cultivar-scoped lateral inflorescence model:
- stable branch and lateral-flower IDs;
- branch origin attached to a measured stem node / leaf axil;
- continuous branch elongation and angle across GDD;
- a secondary bud/head with its own visibility, scale, anthesis, seed-fill, senescence and droop channels;
- same seed + GDD deterministic replay;
- no changes to primary-flower identity or existing canonical state hashes unless the state schema is explicitly versioned;
- explicit absent / dormant state before the source artwork's branch-initiation window.

The onset and morphology must be calibrated to the chosen watercolor cultivar/reference, not assumed to be universal sunflower behavior. Keep the branch optional for species/cultivar profiles that do not express it.

## 4. Why current grouped layers cannot pass as organ cutouts

The 05/06 three-layer and 07/08 four-layer PNGs are broad composition groups. The current `ArtAssetManifestEntry` assigns one attachment, pivot, depth and occlusion group to an asset. Its validator allows a cluster only where all mapped organs share those properties within the defined tolerance.

A group containing stem + multiple leaves + a branch cannot satisfy that contract: those members have different anchors and transforms. Do not map one broad layer to many unrelated organ IDs just to make coverage complete.

Use the grouped layers as:
- visual reference / paint-under;
- a fallback static composite for that exact stage;
- an overlap guide while Figmake prepares organ-level cutouts.

The next Figmake output must either provide independent organ cutouts or explicitly declared rigid clusters whose members genuinely share one transform. If a painted region cannot be separated without damage, keep it as a static cluster and identify the animation limitation.

## 5. Next gates

1. Measure the original 06 artwork landmarks precisely from the source pixels and replace approximate values in the registration record.
2. Calibrate the three 1200×1404 posture references separately, including common baseline, plant bounds and corresponding stem / head / leaf landmarks.
3. Add optional lateral branch and lateral flower topology to the canonical organ model, with dense-GDD continuity and deterministic tests.
4. Re-export all 18 checkpoints × 3 postures and validate the branch origin / secondary head against the source artwork.
5. Have Figmake cut V8 / R5.5 as the first true organ-level packs; record source bounds, crop origins, local pivots and paint-under masks.
6. Reconstruct the master artwork from those cutouts at 100% and at intended app display size. Require ≤2 px attachment/pivot error on the 1024 reference canvas, no visible gaps, no halos, and correct occlusion.
7. Expand to all lifecycle checkpoints only after the first two calibration stages pass.

## Decision

**Stage-06 global registration: provisional pass.**  
**Botanical topology coverage: fail / missing lateral inflorescence.**  
**Per-organ cutout reconstruction: not yet tested.**  
**Three posture reference registration: pending.**

The watercolor 2D direction remains the production target. The whole-plant art must not be replaced by geometric proxies or 3D assets to accommodate the current rig.

The calibration source is the frozen RGB master `public/assets/f8f28.png` (SHA-256 `4a8e4678bf69a4e934c375756fdeaec850bb3e03f36aee4a0867de39003f8a0b`), as recorded in `recovery/figma-make-export-2026-12-07/art/sunflower/review/original-assets.sha256`. The registration JSON pins this checksum so later cutout work can prove it used the unchanged master.


## 6. Three-state source reference registration

The three existing whole-plant posture references are now pinned in `assets-src/botanical/sunflower/SUN-005-watercolor-posture-reference-set-v1/registration.json`. All three files are 1200×1404 and are kept on their original common canvas:

| State | File | Git blob SHA |
|---|---|---|
| Flourishing | `sunflower-06-flourishing.png` | `e6017fa1d5a8ac25efc1c942efdcf8460f83db97` |
| Poised | `sunflower-06-poised.png` | `cbb9ab91b6dfde9b0dee6b09f35c25d77003a33b` |
| Resting | `sunflower-06-resting.png` | `14cc21b865c2392f9f24833c7be0de95a536f633` |

Their registration remains pending because exact anatomical landmarks must be measured from the original PNG pixels. The comparison screenshot is not a measurement source. The next calibration must preserve one shared baseline and use corresponding stem, leaf, primary-head, and lateral-branch landmarks across all three states.
