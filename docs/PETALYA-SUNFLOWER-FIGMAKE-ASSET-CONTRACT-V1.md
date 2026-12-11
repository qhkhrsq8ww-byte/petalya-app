# Petalya Sunflower — Figmake Asset & Coordinate Contract v1

Date: 2026-12-11  
Branch: `docs/petalya-botanical-engine-v1.1`  
Engine input: deterministic `rig-poses-v1.json`, schema v1  
Current reference commit: `94566df31f229dd53756a06680f973c015576ada`

## 1. Purpose

This contract defines how Figmake should prepare watercolor 2D source artwork for the sunflower rig. The engine owns biological timing, organ identity, canonical coordinates, attachment relationships, depth order, and posture deformation. Figmake owns faithful artwork extraction, transparent cutouts, and measurement of each artwork's true local pivot.

**Do not redraw the plant to fit a convenient cutout workflow. Do not replace the watercolor 2D direction with 3D.** Preserve the original watercolor character, edge texture, pigment variation, and natural asymmetry.

## 2. Canonical coordinate system

The exported rig is authoritative. Never estimate positions by eye when an exported anchor or organ transform exists.

| Property | Contract |
|---|---|
| Coordinate space | `plant-local-y-up` |
| Canvas | 1024 × 1024 px |
| Canvas origin | (512, 900) |
| Scale | 420 px per plant-local unit |
| Image Y axis | Down |
| Angle unit | Radians |
| Depth | Ascending; larger depth is closer to viewer |
| Export | 18 growth samples × 3 posture states = 54 poses |

Conversion from plant-local coordinates to source-canvas coordinates:
- `canvasX = 512 + localX × 420`
- `canvasY = 900 − localY × 420`
- `canvasRotation = −localRotation`

Use the exported `canvasPosition` and `canvasRotation` for artwork placement. Do not apply the Y inversion a second time. The export's `endCanvasPosition` is authoritative for stem-segment endpoints.

## 3. Growth checkpoints

The bundle contains the following ordered samples. These are engine checkpoints, not a demand to create 18 unrelated illustrations.

| Sample | GDD | Botanical reference |
|---|---:|---|
| S00-emergence-start | 0 | Germination / emergence start |
| VE | 206 | Emergence |
| V4 | 347 | Four-leaf stage |
| V4-V8-mid | 417 | Vegetative transition |
| V8 | 487 | Eight-leaf stage |
| V12-reference | 627 | Later vegetative stage |
| V8-R1-mid | 767 | Transition toward bud formation |
| R1 | 1048 | Bud visible |
| R2 | 1188 | Bud development |
| R3 | 1328 | Bud development |
| R4 | 1469 | Bud development |
| R4-R5.1-mid | 1539 | Transition toward flowering |
| R5.1 | 1609 | Early flowering |
| R5.5 | 1749 | Mid flowering |
| R6 | 1889 | Flowering / post-flowering transition |
| R7 | 2030 | Seed development |
| R8 | 2170 | Maturity |
| R9 | 2310 | Physiological maturity / senescence |

Use the exact exported GDD values and organ channels for intermediate rendering. Do not hard-code calendar-day assumptions into the artwork.

## 4. Organ identity, pivots, and layer groups

The engine exports stable `organId`, `organType`, `attachmentId`, optional `parentNodeId`, `pivotRole`, `occlusionGroup`, `depth`, `scale`, `opacity`, `channels`, and explicit canvas transforms.

Required art groups:
1. Roots and root crown
2. Stem/internodes (continuous watercolor stem master art preferred; segment masks only if they preserve natural continuity)
3. Cotyledons
4. True leaves, preserving each leaf's identity and natural shape
5. Peduncle / flower-head support
6. Bracts
7. Ray florets / petal ring
8. Disc florets / flower center

Semantic pivot roles are:
- `base-center`: stem segment base
- `petiole-base`: leaf or cotyledon attachment
- `peduncle-base`: flower-head attachment
- `organ-center`: centered individual floral organ
- `root-crown`: root attachment origin

These are semantic roles, **not guessed pixel coordinates**. Figmake must measure the actual pivot inside each extracted source image and record:
- original full-art canvas dimensions;
- cutout bounding box in full-art canvas coordinates;
- transparent cutout dimensions;
- measured pivot in cutout-local pixels;
- corresponding engine `organId` / `anchorId`;
- asset filename, growth applicability, and license/source provenance.

Do not center pivots automatically. Do not trim watercolor bleed or natural edge texture merely to make bounding boxes tight.

## 5. Required deliverables

For each available growth checkpoint:
- one untouched full-composition watercolor master for visual comparison;
- transparent organ cutouts with consistent source-canvas registration;
- a contact sheet showing cutouts and their stable IDs;
- a machine-readable asset manifest mapping every cutout to `organId`, `attachmentId`, `pivotRole`, measured local pivot, source-canvas offset, and applicable checkpoint range;
- an overlap/depth review image using the engine's `occlusionOrder` and depth values;
- a short note for any organ that cannot be separated without visibly damaging the watercolor artwork.

Keep shared artwork shared where the same organ can be reused across nearby checkpoints. Create stage-specific variants only when the biological silhouette or painted artwork genuinely changes (for example, bud-to-open-flower transitions or senescent petals).

## 6. Three posture states

Do not create three independently painted plant sets. Flourishing, poised, and resting are presentation states over the same biological snapshot and stable organ identities.

The engine currently expresses posture through:
- stem centerline bend;
- leaf droop and turgor;
- flower-head inclination and position;
- bract orientation.

The same GDD, phenology stage, organ IDs, and biological state hash must remain invariant when posture changes. Artwork must not bake a posture into its source pixels unless a genuine species-specific shape variant is explicitly approved. The renderer applies posture through measured pivots and engine transforms.

## 7. Acceptance checks before handoff

A checkpoint is accepted only when:
- every visible cutout maps to a stable exported organ ID;
- pivots align to the corresponding exported attachment anchors;
- the reconstructed full plant matches the untouched master-art composition;
- no leaf, petal, or flower center visibly floats away from its attachment;
- depth/occlusion order prevents implausible overlaps;
- all three postures use the same source assets and remain distinguishable through rig transforms;
- the result remains watercolor 2D, not a geometric proxy or 3D render;
- the manifest is complete enough for deterministic reconstruction without manual per-frame repositioning.

The current geometric proxy preview is diagnostic only. It does not approve watercolor quality, cutout pivots, overlap masks, or final animation. Do not begin final production animation until the source-art manifest and reconstructed composition pass review.

## 8. Source of truth

When this document and an exported bundle disagree, the versioned rig bundle is authoritative for coordinates and organ identity. This document is authoritative for the art-preparation workflow and acceptance requirements. Never modify the production Garden as part of this research handoff.


## Existing watercolor source-art audit

The repository already contains eight-stage full-plant watercolor masters, late-stage grouped layers, and three whole-plant posture references. These are not interchangeable asset types:

- lifecycle masters preserve the complete painted plant for stage identity;
- broad late-stage groups are useful composite / paint-under references but do not each have one organ pivot;
- flourishing / poised / resting PNGs are whole-plant posture references and require their own registration.

The stage-06 960×1280 source-art registration is provisional and recorded in `assets-src/botanical/sunflower/SUN-004-watercolor-stage-06-registration-v1/registration.json`. Use `docs/PETALYA-SUNFLOWER-SOURCE-ART-REGISTRATION-AUDIT-V1.md` as the current audit. Preserve the untouched source canvas; apply one global uniform transform to the registered composition. Do not crop/scale each group independently.

The current audit found a missing lateral branch and secondary flower-head topology in the engine. Until those stable organs exist, the stage-06 illustration cannot be fully reconstructed from rig organs. Do not assign the branch to a nearby leaf anchor or mark the art pack complete.

The asset manifest validator intentionally expects a single shared attachment / pivot / depth contract for every organ mapped to one cutout cluster. A broad layer containing unrelated stem and leaf transforms is not a valid rigid cluster. Keep such groups as static paint-under/composite references until Figmake supplies true organ cutouts or a documented rigid cluster.
