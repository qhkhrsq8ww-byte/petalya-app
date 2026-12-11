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
