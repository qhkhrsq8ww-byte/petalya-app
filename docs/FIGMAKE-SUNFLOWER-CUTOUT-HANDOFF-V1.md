# Petalya × Figmake — Sunflower Cut-out Production Handoff v1

This is the production handoff for the original organ-level watercolor direction. It supersedes any suggestion to replace the production rig with whole-plant crossfades.

## Responsibility

- Engine: botanical topology, stable organ IDs, continuous growth, all attachment coordinates, pivots as semantic roles, pose transforms, three postures, depth and deterministic exports.
- Figmake: cut the approved artwork into transparent assets, preserve original paint edges, measure each cut asset's exact local pixel pivot and bounds, prepare paint-under patches, and return a manifest.
- Renderer: apply the engine pose and Figmake manifest. It must not infer botanical positions or recalculate biology.

## Coordinate contract

The exported rig pose uses `plant-local-y-up` units. The 1024×1024 reference canvas conversion is:

- Canvas origin / ground registration: (512, 900) px.
- Scale: 420 px per plant-local unit.
- `canvasPosition.x = 512 + position.x × 420`.
- `canvasPosition.y = 900 − position.y × 420`.
- `canvasRotation = −rotation` because image coordinates have Y down.
- Rotations in the rig are radians, counter-clockwise in Y-up space.

Do not rescale or recenter individual layers. Keep the original 1024×1024 registration canvas for all layers. If an export is cropped, preserve the crop offset in its manifest and restore it before applying rig coordinates.

## Asset IDs

| Engine organ ID | Figmake filename |
|---|---|
| `stem.segment.00..11` | `stem.segment.00.png` … `stem.segment.11.png` |
| `cotyledon.00..01` | `cotyledon.00.png`, `cotyledon.01.png` |
| `leaf.00..11` | `leaf.00.png` … `leaf.11.png` |
| `flower.head` | `flower.head.png` |
| `flower.bracts` | `flower.bracts.png` |
| `flower.ray.00..41` | `flower.ray.00.png` … `flower.ray.41.png` or a documented ray-floret cluster |
| `flower.disc.000..419` | `flower.disc.000.png` … `flower.disc.419.png` or a documented disc cluster |
| `root.tap`, `root.lateral.00..07` | matching root asset IDs |

The engine pose JSON is authoritative for `attachmentId`, optional `parentNodeId`, optional `endAnchorId` / `endPosition` for internodes, attachment, position, rotation, scale, opacity, depth, channels and occlusion group. Every stem segment exports both its start pivot and exact end joint; consecutive segments must meet at the same node coordinate. Leaf `attachmentId` points to its exact petiole-base anchor (for example `leaf.00.attachment`); `parentNodeId` records its botanical stem node (for example `stem.node.01`). The asset manifest is authoritative for pixel-level `assetPivot`, source bounds, crop offset, file path and paint-under links. Anchors include both plant-local and canvas-pixel coordinates.

## Asset manifest schema

Every file or documented cluster must provide:

```json
{
  "assetId": "sunflower/leaf.00",
  "organId": "leaf.00",
  "fileName": "leaf.00.png",
  "sourceArtworkId": "SUN-001",
  "canvas": { "width": 1024, "height": 1024 },
  "sourceBounds": { "x": 0, "y": 0, "width": 0, "height": 0 },
  "cropOffset": { "x": 0, "y": 0 },
  "assetPivot": { "x": 0, "y": 0 },
  "pivotRole": "petiole-base",
  "attachmentId": "leaf.00.attachment",
  "parentNodeId": "stem.node.01",
  "occlusionGroup": "leaf-whorl.01",
  "depthPolicy": "engine",
  "paintUnder": ["stem.node.01"],
  "clusterMembers": [],
  "alphaEdgeReview": "pending",
  "reviewStatus": "pending"
}
```

The numeric pivot and bounds above are placeholders in the schema example. Figmake must measure them from the approved artwork; never copy the zeros as real values.

## Cut requirements

1. Preserve watercolor pigment edges and translucent washes. Do not vectorize, sharpen or redraw the cut edges.
2. Keep alpha transparency clean; no white matte, fringe or missing edge pixels.
3. Each leaf must retain the petiole-to-lamina connection; use paint-under where the cut exposes a hole.
4. Stem segments must overlap at joints with no gaps during interpolation.
5. Flower head, bracts, ray florets and disc must preserve their actual painted overlap.
6. If an organ cannot be separated without visible damage, return it as a declared cluster with a shared pivot and member list. Never force an inaccurate cut.
7. Deliver a layered composite preview and isolated pivot preview for each checkpoint / posture family.
8. Do not invent or modify engine coordinates to compensate for cut errors.

## Acceptance

- Composite is registered to the 1024×1024 reference canvas.
- Every cut asset matches exactly one engine organ ID or one declared cluster.
- Asset-local pivot is measured and recorded.
- No visible gap at petiole / stem, stem segment joints or flower / peduncle.
- Occlusion order matches the pose's deterministic depth ordering.
- All three postures preserve the same biological stage and stable organ IDs.
- Scrubbing between adjacent GDD samples produces no unexplained jumps.
- A failed cut is returned with a reason and annotated source preview; do not silently approximate.

## Export

Run:

```bash
node --experimental-strip-types scripts/botanical/export-sunflower-rig-fixtures.mjs petalya-figmake-reference-v1 artifacts/sunflower-rig-fixtures-v1.json
```

This produces every reference checkpoint and every between-checkpoint midpoint × all three postures as a machine-readable JSON handoff. The CI workflow also publishes this file as the `sunflower-rig-fixtures-v1` artifact.


## Source-art canvas registration clarification (2026-12-11)

The 1024×1024 dimensions above describe the **engine rig canvas**, not a requirement to resize every original illustration to 1024×1024 before cutting.

The existing approved stage-06 watercolor master is documented on a 960×1280 source canvas. Preserve that source canvas and its pixel coordinates for all cutouts. Apply one measured, uniform source-to-rig similarity transform to the full composition; do not independently stretch X/Y, recenter individual layers, or resize cutouts independently.

The current provisional stage-06 registration (base + main peduncle fit) is stored at:
`assets-src/botanical/sunflower/SUN-004-watercolor-stage-06-registration-v1/registration.json`

Its current fit is scale 0.6541924212, rotation -0.0386835394 rad, translation (183.1382213, 82.5908590) px. The upper-stem landmark check residual is 8.17 px. These values are a calibration hypothesis based on approximate landmarks; Figmake must remeasure them from source pixels before approval.

For each cutout, record both:
- `sourceBounds` and `cropOrigin` in the untouched source-art canvas;
- the global source-to-rig registration transform and measured pivot in cutout-local pixels.

The three 1200×1404 whole-plant posture references are a separate artwork family and require a separate registration. Do not reuse the stage-06 960×1280 transform.

See `docs/PETALYA-SUNFLOWER-SOURCE-ART-REGISTRATION-AUDIT-V1.md` for the current topology gap: the illustrated lateral branch and secondary flower head are not yet represented by dedicated engine organs.
