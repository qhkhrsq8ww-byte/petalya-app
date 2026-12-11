# Sunflower Rig Visual QA — Prototype Pass 1

Date: 2026-12-11
Branch: `docs/petalya-botanical-engine-v1.1`
Input: exported `rig-poses-v1.json` (18 samples × 3 postures)
Preview: six checkpoints (VE, V8, R1, R5.5, R8, R9) × three postures.

## Purpose and scope

This is a deliberately simple geometric proxy renderer, not production artwork and not a replacement for the watercolor direction. It reads the exported rig coordinates and organ channels directly to inspect silhouette placement, lifecycle progression, and posture readability before any real cutouts are commissioned.

The preview maps the rig's 1024×1024 canvas coordinates into a 340×340 review tile. Stem segments use their declared start/end positions; leaves use their exported canvas positions, rotation, length, and width ratio; ray florets and disc florets use their own exported positions and visibility channels.

## What passed visually

- The lifecycle sequence is legible at a coarse level: emergence → seedling → budding → blooming → fading.
- The flowering and senescence channels create a visible difference between R5.5, R8, and R9.
- Organ placement remains inside the shared plant canvas and the stem/leaf attachments form a continuous central plant silhouette in the selected checkpoints.
- The same GDD can be rendered in all three posture states without changing the biological stage or organ identity.

## Blocking visual finding: posture states are not perceptually distinct

The three columns (flourishing / poised / resting) are almost indistinguishable at normal preview size.

Measured from the exported pose data, comparing each posture against poised:

| Checkpoint | Maximum anchor displacement on 1024px canvas |
|---|---:|
| V8 | 0.4032 px |
| R1 | 0.4032 px |
| R5.5 | 0.4032 px |
| R8 | 0.4032 px |

The maximum corresponding displacement in a 340px preview is approximately 0.134px. Organ rotation differences are also small (roughly 0.02–0.042 radians in the sampled comparisons). The current posture test only proves that coordinates are technically unequal; it does not prove that a person can see the difference.

### Required correction

Treat posture as a meaningful presentation deformation, not a metadata-only or subpixel delta. Revise the posture deformation model so that:

- flourishing, poised, and resting produce clearly distinguishable but restrained silhouettes;
- changes are concentrated in biologically plausible channels (stem curvature, petiole/leaf angle, leaf droop/turgor, flower-head inclination), not uniform translation of the whole plant;
- all three states preserve the same GDD, phenology stage, organ IDs, and biological state hash;
- the transitions remain continuous over dense GDD sampling and do not create anchor jumps;
- acceptance is based on rendered silhouette difference at normal display size, not only on unequal floating-point coordinates.

Do not hard-code asset-local pivots or claim watercolor cutout alignment from this proxy. Figmake must still measure pivots from the real source artwork.

## Current decision

**Lifecycle proxy: provisional pass. Three-state visual readability: fail / revise before handoff.**

Keep the watercolor 2D master-art direction. This proxy is only a diagnostic harness for the coordinate engine.


---

## Re-test 2 — posture deformation after rig correction

Date: 2026-12-11  
Input commit: `94566df31f229dd53756a06680f973c015576ada`  
Artifact: `petalya-sunflower-rig-poses-v1` (54 poses; 18 samples × 3 postures)  
Preview: `petalya-rig-sketch-review-v3.png` (VE, V8, R1, R5.5, R8, R9 × 3 postures)

The previous subpixel finding is superseded by this export. The current rig applies posture deformation across stem, leaf, and flower-head presentation channels. The preview reader was also updated to consume the exported nested `pose` object and the declared 1024×1024 canvas coordinate contract.

### Quantitative results

Flourishing-to-resting maximum anchor displacement is now 26.01 px on the 1024px canvas at every sampled checkpoint. The maximum displacement from flourishing to poised, and poised to resting, is 13.00 px. Mean anchor displacement varies with the number and placement of active anchors:

| Checkpoint | F→P mean | P→R mean | F→R mean | F→R max |
|---|---:|---:|---:|---:|
| VE | 0.73 px | 0.69 px | 1.42 px | 26.01 px |
| V8 | 8.43 px | 8.39 px | 16.82 px | 26.01 px |
| R1 | 7.10 px | 7.06 px | 14.17 px | 26.01 px |
| R5.5 | 4.57 px | 4.53 px | 9.10 px | 26.01 px |
| R8 | 4.24 px | 4.22 px | 8.46 px | 26.01 px |
| R9 | 4.24 px | 4.22 px | 8.46 px | 26.01 px |

Mean leaf droop is consistently separated by posture at vegetative and flowering checkpoints: flourishing 0.158, poised 0.218, resting 0.318. At R8 it is 0.393 / 0.453 / 0.553; at R9 it is 0.475 / 0.535 / 0.635. Resting leaf turgor is reduced to 0.92 in these samples while flourishing and poised remain at 1.0. Flower-head inclination differs by 0.063 rad between flourishing and resting before late senescence; at R8/R9 the base senescence inclination is already larger, with a further 0.098 rad posture spread.

### Visual review

- V8 and R1 now show visible leaf presentation differences at review scale; the difference is not merely floating-point noise.
- R5.5 shows a modest but observable change in the plant silhouette. The flower-head difference remains restrained and is less immediately legible than the leaf change.
- At R8/R9, lifecycle senescence dominates the silhouette. The posture delta is still present in the data but is harder to distinguish perceptually from the biological decline.
- VE has too few developed organs for three distinct whole-plant silhouettes. A large maximum anchor delta alone is not sufficient evidence of visible state separation at this stage.
- The proxy is intentionally geometric. It is not a watercolor quality, cutout-pivot, overlap, or final animation acceptance test.

### Decision and next gate

**Engine deformation: quantitative pass. Visual posture readability: partial pass / revise before art handoff.** This replaces the earlier claim that all posture states were effectively identical, but does not authorize a Figmake handoff yet.

Next work:
1. Keep biological age, GDD, phenology, organ identity, and biological state hash invariant across postures.
2. Review active stem/leaf/head anchors separately from dormant or low-visibility organs; do not let a single maximum displacement hide a mostly unchanged silhouette.
3. Tune posture contribution by developmental stage: preserve a restrained distinction in VE, make leaf posture clear from V8 through R5.5, and prevent late senescence from swallowing the presentation-state difference.
4. Add renderer-side silhouette metrics at intended display sizes (including 340px) and retain dense-GDD continuity checks.
5. Obtain real watercolor source-art pivots and overlap masks from Figmake before validating cutout alignment or animation.

The watercolor 2D master-art direction remains unchanged. Do not replace it with 3D assets or use this proxy as final artwork.


## Browser-render and existing-art audit

The successful Growth Lab CI browser-render artifact for input commit `94566df31f229dd53756a06680f973c015576ada` was also inspected. It contains production Chromium captures for representative GDD values, the existing eight-stage sunflower art references, and the three posture reference cards.

Observations:
- The existing watercolor reference set communicates a coherent eight-stage progression from emergence through maturity. This is the correct art direction and remains the visual benchmark.
- The existing three-card posture reference (flourishing / poised / resting) is visibly differentiated at whole-plant level: leaf spread and droop, stem presentation, and overall vitality shift while the sunflower remains the same developmental subject.
- Those cards are a useful visual target, but the screenshot alone does not prove that the current rig renderer is reconstructing those states from shared cutouts and measured pivots. Treat them as reference artwork, not as proof of the rig's final animation.
- The Growth Lab rig-pose page confirms the coordinate contract is exposed in-app (1024×1024, plant-local Y-up to canvas Y-down, 420 px/unit), and exposes per-organ IDs, anchors, and channels for inspection.
- The app screenshot is not a substitute for the six-checkpoint proxy review; both are required because one validates the existing artwork target and the other diagnoses engine coordinate behavior.

The remaining blocker is the bridge between them: reconstruct the existing watercolor art from shared organ cutouts using the exported transforms and measured pivots, then compare it directly against the untouched master artwork at the same six checkpoints and all three postures.
