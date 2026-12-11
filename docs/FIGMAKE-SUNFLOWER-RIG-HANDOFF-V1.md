# Figmake Sunflower Rig Handoff v1

Status: engineering handoff draft; do not treat art as production-approved until visual calibration passes.
Branch: `docs/petalya-botanical-engine-v1.1`
Companion contract: `docs/PETALYA-SUNFLOWER-ART-RIG-SPEC-V1.md`

## Purpose

Figmake receives coordinates from the botanical engine. Figmake must not infer plant structure, reposition organs by eye, or redefine the three posture states. The artwork is cut to fit the exported rig, not the rig adjusted to fit arbitrary cutouts.

## Generate the current coordinate package

From the repository root:

```bash
pnpm install
pnpm export:sunflower-rig
pnpm validate:sunflower-rig
```

Optional output path and deterministic seed:

```bash
pnpm export:sunflower-rig artifacts/sunflower-rig/rig-poses-v1.json petalya-figmake-reference-v1
```

The exporter writes a JSON bundle containing 18 GDD samples × 3 posture states = 54 rig poses. The validator then checks the complete pose matrix, finite numeric transforms, unique organ and anchor IDs, resolvable attachment/parent/end-anchor references, exact occlusion permutations, stable organ identity and biological state hashes across the three presentation postures, and distinct pose hashes. The 18 samples are 14 named biological reference checkpoints (VE through R9), one explicit emergence baseline at GDD 0, and three deliberately selected in-between samples. This is a calibration set, not a claim that only these times exist: the engine evaluates arbitrary GDD continuously.

The engine also provides `src/botanical/core/art-manifest.ts`. Its `validateArtAssetManifest(manifest, pose)` function checks Figmake's measured manifest against a specific exported pose: canvas registration, organ IDs, attachment / parent references, source bounds, crop origin, local pivot, depth, occlusion group and posture. For final acceptance, call `validateArtAssetManifest(manifest, pose, { requireCompleteCoverage: true })` so every rig organ must be mapped to a cutout or declared cluster. The automated tests include valid and deliberately broken manifests. The CI workflow runs the bundle validator after export and before artifact publication; an invalid coordinate package cannot be published as a successful handoff.

Each pose includes:
- canonical seed, GDD, biological age, phenology stage and posture;
- plant-local Y-up anchors and 1024×1024 canvas projections;
- stable organ IDs, attachment IDs, parent node IDs, asset pivot roles;
- position, rotation, scale, opacity, depth, end anchors for internodes;
- organ-specific channels and deterministic hashes;
- explicit occlusion order.

## Figmake source-art requirements

Use one approved complete sunflower illustration as the registration master for a stage/posture artwork set. Keep the original source canvas registration. Export organ PNGs with transparency and retain source-canvas offsets; do not tightly crop without recording the crop origin.

Required deliverables:
1. Complete source illustration and source artwork ID.
2. Individually cut organs or declared non-separable organ clusters.
3. Transparent PNGs with preserved pigment edges and no white matte.
4. Per-asset manifest with source bounds, local pivot, original canvas size, attachment ID, parent node ID, depth, occlusion group, stage, posture and review state.
5. Reassembled composite preview using the exact source-canvas dimensions.
6. Rig overlay preview showing attachment anchors, asset pivots, bounds and organ IDs.

## Required manifest shape

```json
{
  "manifestSchemaVersion": 1,
  "speciesId": "helianthus-annuus",
  "sourceArtworkId": "sunflower-stage-posture-source-v1",
  "canvas": { "width": 1024, "height": 1024 },
  "stageCheckpoint": "V8",
  "posture": "poised",
  "assets": [
    {
      "assetId": "sunflower.V8.poised.leaf.00",
      "organId": "leaf.00",
      "fileName": "leaf.00.png",
      "sourceBounds": { "x": 0, "y": 0, "width": 0, "height": 0 },
      "cropOrigin": { "x": 0, "y": 0 },
      "pivot": { "x": 0, "y": 0, "space": "asset-local-pixels" },
      "attachmentId": "leaf.00.attachment",
      "parentNodeId": "stem.node.01",
      "depth": 0,
      "occlusionGroup": "leaf-whorl.01",
      "reviewStatus": "needs-review"
    }
  ]
}
```

The numeric bounds and pivot values above are placeholders showing the schema only. Figmake must measure them from the approved source artwork; do not copy zeros as coordinates.

## Calibration protocol

1. Start with one checkpoint and one posture (recommended: V8 / poised).
2. Reassemble all cut assets using the exported pose and manifest.
3. Compare against the approved source artwork at 100% zoom.
4. Correct source-art cutting / pivot metadata first. Do not silently alter engine coordinates to hide a cutting error.
5. Run the same asset pack through flourishing and resting poses.
6. Scrub the adjacent GDD samples and verify there are no gaps, jumps, clipping or incorrect depth changes.
7. Only after this passes, expand to bud and flowering checkpoints, then to the complete life cycle.

## Acceptance gates

- Attachment and pivot error ≤ 2 px on the 1024×1024 reference canvas.
- No visible gap at petiole/stem or flower/peduncle joints.
- No missing or duplicated painted contour; no white halos.
- Correct front/back overlap and paint-under coverage during movement.
- Same seed + GDD + posture reproduces the same pose hash.
- Changing posture preserves GDD, biological stage and stable organ IDs.
- Continuous GDD scrubbing shows no uncommanded positional jump.

## Known limitations / do not misrepresent

- The current coordinate projection (origin 512,900; 420 px/unit) is a calibration default. It must be aligned to the selected source illustration's baseline and plant bounds before production use.
- The engine's 2D projected phyllotaxis and flower ray layout are still provisional until compared against the approved illustration.
- Exact asset-local pixel pivots cannot be known until Figmake returns the measured manifest.
- A coordinate-only rig preview is not proof that real watercolor cutouts align. The previous cutout experiment remains a failed spatial-registration test until this protocol passes.
- The 420 disc-floret descriptors are stable canonical identities; Figmake may deliver a single disc cluster asset if individual watercolor florets cannot be separated cleanly, while preserving the canonical data mapping.

## Ownership

- Engine: botanical topology, stable IDs, continuous coordinates, posture channels, depth and export.
- Figmake: source artwork cutting, pixel pivots, bounds, transparency, overlap paint-under and manifest measurements.
- Renderer: apply the exported transforms and manifest; no biological inference.
