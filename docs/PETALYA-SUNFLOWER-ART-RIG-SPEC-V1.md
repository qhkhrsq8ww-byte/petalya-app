# Petalya Sunflower Organ Rig & Spatial Contract v1

Status: implementation contract for the research branch  
Branch: `docs/petalya-botanical-engine-v1.1`  
Species: `helianthus-annuus`  
Date: 2026-12-11

## 1. Decision

Restore the original organ-level animation direction. Do not replace it with full-plant stage-image crossfades as the primary production solution.

The pipeline is:

1. Botanical engine evaluates one deterministic canonical plant state.
2. The engine exports exact per-organ attachment coordinates, pivots, transforms, depth and visibility for the requested GDD / age / posture.
3. Figmake cuts the approved complete botanical artwork into transparent organ assets and names them against the engine contract. Figmake must not invent or eyeball placement coordinates.
4. Renderer attaches each cut-out to the engine-provided rig pose and applies only the declared local deformation channels.
5. Three posture states remain independent from biological lifecycle.

The recent cut-out experiment is a failed integration test, not a reason to abandon organ-level artwork. Its failure showed that the existing rig contract is incomplete: the renderer had anchors, but no complete asset-local pivot / attachment / bounds / overlap contract and no verified source-art registration.

## 2. Responsibility boundaries

### Botanical engine owns

- Species-specific organ topology and stable organ IDs.
- Biological emergence, growth, unfolding, flowering and senescence.
- Continuous organ attachment coordinates at every evaluated time.
- Plant-local transforms, pivot locations, orientation, scale and depth order.
- Three posture outputs: `flourishing`, `poised`, `resting`.
- Deterministic seed variation and deterministic state replay.
- A machine-readable rig export and stage fixtures for artwork production / QA.

### Figmake owns

- Cutting each organ from the approved complete source artwork.
- Preserving the original painted contour, pigment edges, paper grain and transparent antialiasing.
- Exporting clean transparent PNGs (or another explicitly agreed lossless format).
- Recording each layer's source-canvas bounds and asset-local pivot.
- Keeping organ IDs / filenames exactly as specified by the engine.
- Returning the cut assets and a manifest. Figmake must not change botanical coordinates, leaf order, attachment nodes, scale or posture semantics to make a cut look convenient.

### Renderer owns

- Applying engine transforms to matching assets.
- Correct compositing and declared overlap order.
- Small local animation only where a matching channel exists.
- No biological calculations and no inferred attachment positions.

## 3. Canonical coordinate system

All rig coordinates are plant-local and renderer-neutral.

- Canvas reference: 1024 × 1024.
- Origin: ground contact at the horizontal center of the main stem.
- +X: right.
- +Y: up.
- +Z: toward the viewer.
- Engine rig-space uses plant-local model units with Y-up; do not call these units normalized pixels.
- The reference output canvas is 1024 × 1024 px, with ground origin at (512, 900) px and 420 px per plant-local unit.
- Conversion: `canvasX = 512 + x × 420`; `canvasY = 900 − y × 420`. Image-space rotation is the negative of the Y-up rig rotation.
- Angles are radians, positive counter-clockwise in rig-space.
- Scale is dimensionless except where a channel explicitly reports a physical model-unit measurement.
- The engine supplies semantic pivot roles and exact attachment anchors. Figmake measures the exact pixel pivot inside each cut asset; the engine cannot know that pixel until the artwork is cut.
- Every organ has a stable `organId`, exact attachment anchor, optional botanical parent node, semantic pivot role, local transform, visibility, depth key and deformation channels.

Do not mix pixel coordinates, normalized image coordinates and rig-space coordinates in the same field. Every export must declare its coordinate space and units.

## 4. Required rig pose schema

The engine exports a serializable pose. Its current implementation is in `src/botanical/core/rig-pose.ts`; the shape below is the semantic contract (field names may evolve only with a schema-version change):

```ts
type Vec2 = { x: number; y: number };
type Vec3 = { x: number; y: number; z: number };

type OrganPose = {
  organId: string;
  organType:
    | "root" | "stem-segment" | "cotyledon" | "leaf"
    | "flower-head" | "bract" | "ray-floret" | "disc";
  attachmentId: string;   // exact anchor ID used by the renderer
  parentNodeId?: string;  // botanical parent, e.g. stem.node.01
  attachment: Vec3;       // plant-local model units, Y-up
  position: Vec3;         // asset pivot placement in plant-local model units
  pivotRole: string;      // semantic role; Figmake supplies exact asset-local pixel pivot
  rotation: number;       // radians
  scaleX: number;
  scaleY: number;
  opacity: number;        // 0..1
  depth: number;          // larger means closer to viewer
  canvasPosition: Vec2;  // exact 1024×1024 output pixel coordinate
  canvasRotation: number;
  channels: Record<string, number>;
};

type PlantRigPose = {
  schemaVersion: 1;
  speciesId: "helianthus-annuus";
  seed: string;
  ageDays: number;
  thermalTimeGdd: number;
  phenologyStage: string;
  posture: "flourishing" | "poised" | "resting";
  coordinateSpace: "plant-local-y-up";
  canvas: { width: 1024; height: 1024; origin: Vec2; pixelsPerUnit: 420 };
  anchors: Array<{ anchorId: string; position: Vec3; canvasPosition: Vec2 }>;
  organs: OrganPose[];
  occlusionOrder: string[];
  stateHash: string;
};
```

This is a contract shape, not a requirement to use these exact TypeScript names if an existing public API convention is preferable. Do not omit the semantic fields.

## 5. Sunflower topology and stable IDs

The initial sunflower rig must expose the following stable IDs:

- Stem internodes: `stem.segment.00` through `stem.segment.11`.
- Stem nodes: `stem.node.01` through `stem.node.12`.
- Cotyledons: `cotyledon.00`, `cotyledon.01`.
- True leaves: `leaf.00` through `leaf.11`, attached to their corresponding node.
- Main terminal inflorescence: `flower.head`.
- Bract groups: stable indexed IDs, not a renderer-created random list.
- Ray florets: stable indexed IDs for the selected art topology.
- Disc florets: `disc.000` through `disc.419` where individual disc detail is used; the renderer may batch them only if stable per-floret identity is retained in the canonical model.
- Roots: `root.tap`, `root.lateral.00` through the declared lateral-root count. Every lateral root has its own attachment anchor on the taproot and declares `root.tap` as its parent; lateral roots must not all originate at the crown.
- Cotyledons: `cotyledon.00` and `cotyledon.01` share the biological collar but each has an individual cutout attachment anchor.

A leaf's identity must not change when it unfolds, changes posture or becomes senescent. A flower head must remain attached to the terminal stem axis while its bud / anthesis / maturity silhouette changes.

## 6. Coordinate evaluation at every growth period

Coordinates must be computed from continuous biological state, not selected from a hand-authored static image position table.

For every input GDD, the engine must return:

1. Stem centerline and each internode's start / end coordinates.
2. Every node coordinate.
3. Every leaf attachment coordinate, pivot, angle, length, width, droop and depth.
4. Cotyledon attachments and transforms.
5. Flower-head attachment, pivot, scale, orientation and head-droop.
6. Root attachment and direction.
7. Visibility / emergence and senescence for each organ.
8. Three-posture-specific visual pose channels.

The current regional reference fixtures should include these botanical checkpoints where applicable:

| Checkpoint | Reference GDD | Required visual evidence |
|---|---:|---|
| VE | 206 | emergence, cotyledon placement |
| V4 | 347 | first true-leaf pairs / nodes |
| V8 | 487 | expanding leaf sequence and internodes |
| R1 | 1048 | terminal miniature floral head |
| R2 | 1188 | elongated immature bud |
| R3 | 1328 | visible bud above nearest leaf |
| R4 | 1469 | beginning of inflorescence opening |
| R5.1 | 1609 | early anthesis |
| R5.5 | 1749 | mid anthesis |
| R6 | 1889 | flowering completion / ray-floret decline |
| R7 | 2030 | back of head pale yellow |
| R8 | 2170 | back yellow, bracts still green |
| R9 | 2310 | physiological maturity / bract senescence |

These GDD values are a North Dakota regional reference profile (base 44°F / 6.7°C), not universal dates or universal cultivar thresholds. Keep the existing provenance warning visible in code and fixtures.

The engine must also support arbitrary GDD values between checkpoints. Use deterministic interpolation / continuous growth functions; never snap the plant to the nearest checkpoint.

## 7. Three posture states

Posture is a second axis, independent of lifecycle. The same biological age and GDD must retain the same organ identities, node order and biological stage across all three postures.

- `flourishing`: more open / turgid visual expression, within species-plausible limits.
- `poised`: neutral baseline pose.
- `resting`: gently relaxed expression, within species-plausible limits.

Posture may change declared presentation channels such as leaf droop, turgor expression, stem lean, flower-head inclination and selected color / saturation channels. It must not rewrite the plant's age, accumulated GDD, true-leaf identity/count, flowering chronology or senescence chronology.

For a fixed seed + GDD, evaluating all three postures must preserve stable organ IDs and biological progress. Posture-specific coordinates may differ only through explicit, bounded posture response parameters.

Do not create three unrelated plants or three unrelated rig topologies.

## 8. Figmake cutting and export requirements

Each approved complete source illustration is the registration master for its corresponding stage / posture artwork.

Figmake must deliver:

- One transparent asset per independently animated organ or declared organ cluster.
- Exact source-canvas dimensions retained for all exports; do not tightly crop unless the manifest also preserves the crop offset and original canvas registration.
- No baked-in white / paper background in transparent organ exports.
- No halos, white fringes, missing pigment edges or accidental holes.
- A consistent asset-local pivot matching the engine pose contract.
- Paint-under / overlap patches wherever a foreground organ hides the cut edge of a rear organ.
- A source-canvas preview with all cut layers togglable.
- A manifest conforming to `ArtAssetManifest` in `src/botanical/core/art-manifest.ts`, with `assetId`, `organIds[]`, `sourceArtworkId`, `fileName`, `canvas`, `sourceBounds`, `cropOrigin`, asset-local pixel `pivot`, `attachmentId`, optional `parentNodeId`, `depth`, `occlusionGroup`, `posture`, `stageCheckpoint` and `reviewStatus`.
- A manifest validation result from `validateArtAssetManifest(manifest, pose)`; unresolved issues block acceptance.

Suggested file naming:

```
sunflower/{stage}/{posture}/
  stem.segment.00.png
  leaf.00.png
  leaf.01.png
  cotyledon.00.png
  flower.head.png
  flower.bracts.png
  flower.ray-florets.png
  flower.disc.png
  manifest.json
  composite-preview.png
```

If several painted organs cannot be separated without destroying watercolor edges, Figmake must flag the group as a non-separable cluster and return its bounds / pivot. Do not force a bad cut. The engine can support a declared cluster asset with a shared transform.

## 9. Occlusion and paint-over contract

Correct coordinates alone are not enough. Every organ asset must declare which neighboring organ it sits behind / in front of.

At minimum:

- Stem is behind attached leaves unless the source artwork clearly paints a stem segment over a petiole.
- Petiole joins the stem at the declared node; no visible gap.
- Upper leaves may overlap lower leaves according to the source composition and phyllotaxis.
- Flower head is attached to the terminal stem and its bracts sit behind ray florets.
- Ray florets sit around / behind the disc according to the approved illustration's actual construction.
- Paint-under patches must cover exposed cut edges during rotation / unfolding.
- Depth ordering must be deterministic and must not be inferred from array order.

The manifest and rig pose must both be able to identify the occlusion group / depth order. A multi-organ cluster may use one shared transform only when all mapped organs share the same attachment and occlusion group; small depth variation is allowed within the validator's explicit cluster tolerance.

## 10. QA and acceptance gates

No cut-out pack is accepted based on a single composite screenshot.

For every checkpoint and posture:

1. Render the full plant with the engine pose and Figmake assets.
2. Render the rig overlay showing all attachment points, pivots, bounds and depth labels.
3. Render each organ in isolation with its pivot crosshair.
4. Compare the composite against the approved source artwork.
5. Check for gaps at stem / petiole / flower connections.
6. Check leaf order, leaf side, phyllotaxis, overlap and clipping.
7. Scrub continuously between checkpoints to detect positional jumps.
8. Verify deterministic replay: same seed + same GDD + same posture = same pose hash.
9. Verify posture changes do not change biological stage or GDD.
10. Verify no renderer-side biological calculations.

Acceptance tolerances for the first calibration pass:

- Attachment point error: <= 2 px on a 1024 × 1024 reference canvas.
- Pivot error: <= 2 px.
- Composite organ contour mismatch: review visually; do not accept major missing / duplicated painted areas.
- No visible connection gap at petiole / stem or flower / stem at 100% zoom.
- No uncommanded position jump greater than 1 px between adjacent scrub samples at a sufficiently fine GDD step, excluding deliberate emergence / abscission transitions.

## 11. Implemented in the current research branch

The existing prototype has useful foundations: deterministic seed variation, internode descriptors, phyllotaxis, stable leaf IDs, stem anchors, flower descriptors and canonical state hashing.

The first deterministic rig-pose exporter, Figmake handoff, and automated rig contract tests have been added. The requested posture is evaluated as an absolute presentation state rather than a delta from the environment-derived source posture. Cotyledons now have individual attachment anchors and lateral roots branch from distinct points along the taproot. Remaining work before production acceptance:

1. Calibrate the 420 px / model-unit canvas projection against the selected approved source artwork and baseline.
2. Validate the current projected leaf-angle convention against the real two-dimensional illustration; 3D phyllotaxis is not automatically identical to a 2D painted pose.
3. Add per-species art-profile bounds / pivot calibration after Figmake returns measured asset manifests.
4. Add visual regression overlays using the actual transparent cut assets.
5. Validate flower ray-floret layout against the selected illustration; current radial pose descriptors are a rig placeholder until source-art registration.
6. Add renderer integration tests for transform-origin handling, crop offsets and paint-under patches.
7. Keep biology, posture response and renderer-only wind motion as separate layers of state.
8. Keep the cut-out demo marked as failed spatial-registration validation until the real asset manifest + composite QA passes.

## 12. Non-goals

- Do not switch the production direction to full-plant image crossfades.
- Do not ask Figmake to guess or author botanical coordinates.
- Do not make the renderer infer anchors from image bounds.
- Do not let a visual asset change biological age or GDD.
- Do not merge this research work into the production Garden without explicit approval.
