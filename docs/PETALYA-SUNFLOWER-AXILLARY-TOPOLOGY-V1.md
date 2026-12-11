# Petalya Sunflower Axillary Topology Contract V1

Status: implementation contract; biological timing remains uncalibrated until cultivar/reference measurements are attached.

## Why this exists

The stage-06 watercolor master contains a lateral shoot with a secondary capitulum. The current organ model and rig represent one terminal capitulum only. This is a topology gap, not an asset-pivot or cutout-registration defect. The lateral shoot must not be attached to a nearby leaf anchor or approximated by deforming the main stem.

This contract makes the engine capable of representing branching cultivars without asserting that all *Helianthus annuus* plants branch in the same way.

## Scope and biological guardrails

- Branching is an explicit cultivar/reference-profile capability. A non-branching profile emits no axillary shoot organs.
- The terminal capitulum remains independent from any secondary capitulum.
- Branch initiation, elongation, bud initiation, anthesis and senescence are separate continuous developmental curves. They must not be collapsed into one visibility toggle.
- All developmental curves use the same canonical thermal-time input (GDD) as the main plant. Calendar-day values may be used only as a documented regional fallback.
- Do not infer branch initiation GDD from the fact that a branch is visible in a late-stage illustration. A measured earlier-stage reference or cited cultivar source is required.
- Exercise, sleep, heart-rate trends and presentation posture may affect visual channels only; they cannot create/delete branches, change GDD thresholds, or change organ identity.
- Stable IDs are derived from profile-defined branch identity, never array position after filtering.

## Profile contract (to be implemented)

A cultivar profile may declare zero or more axillary branch sites. Each site needs:

- `siteId`: stable botanical identifier, e.g. `axil.node.08`.
- `parentStemNode`: existing main-stem node ID.
- `initiationGdd` and `emergenceDurationGdd`: sourced values with provenance and uncertainty.
- `azimuthRadians` or a deterministic phyllotaxis-derived orientation.
- `branchLengthAtMaturity`, `branchElongationStartGdd`, and `branchElongationEndGdd`.
- A secondary inflorescence profile with independent bud-initiation, anthesis, seed-fill and senescence thresholds.
- A provenance record: source/cultivar/region, measured or literature-derived status, source URL or asset landmark, and uncertainty.

No default branch sites or numeric thresholds are to be invented for the generic sunflower profile. An empty profile is valid.

## Organ and rig identity contract

For each declared site, the organ model may emit:

- `branch.<siteId>.segment.<n>` for branch stem segments.
- `branch.<siteId>.node.<n>` for branch nodes.
- `flower.head.secondary.<siteId>` for its own capitulum.
- `flower.bracts.secondary.<siteId>`, ray-floret and disc-floret children with independent IDs.

Required rig anchors:

- `branch.<siteId>.attachment` at the exact axillary parent node.
- `branch.<siteId>.node.<n>` along the branch centerline.
- `flower.head.secondary.<siteId>.peduncle` and `flower.head.secondary.<siteId>.center`.

Every branch organ must declare its parent node, attachment, pivot role, depth and occlusion group. Main-stem anchors and terminal flower anchors remain unchanged by adding a branch site.

## Determinism and continuity gates

1. Identical seed, profile, GDD and posture produce byte-stable organ IDs and equivalent poses.
2. A profile with no branch sites produces exactly the existing single-terminal-flower topology.
3. Before the measured initiation threshold, branch organs are absent (or dormant only when explicitly requested); after initiation they emerge continuously.
4. Dense GDD scrubbing across initiation, elongation, secondary bud formation, anthesis and senescence has no coordinate jumps, scale pops or ID churn.
5. Branch attachment remains coincident with its declared main-stem node at every sampled GDD and posture.
6. The secondary flower has independent lifecycle channels; its state must not be aliased to the terminal flower.
7. Changing Flourishing / Poised / Resting changes presentation only. GDD, phenology, organ IDs and canonical biological state remain invariant.
8. The occlusion order includes each emitted organ exactly once and preserves branch-behind/branch-in-front relationships from the registered artwork.

## Calibration and Figmake gates

- First measure the source master at original resolution: axillary attachment, branch centerline, branch tip/peduncle, secondary head center and visible organ boundaries.
- Register the stage-06 master with one uniform similarity transform. Record source-space coordinates and tolerances; do not stretch axes independently.
- Use earlier-stage masters to bracket when the axillary shoot first becomes visible. If the source set cannot bracket initiation, retain an explicit unknown timing and do not claim biological timing calibration.
- Add the corresponding cultivar/reference profile only after the branch site and its developmental timing have provenance.
- Figmake receives organ cutout requests only after the engine exports the matching anchors and the reconstructed full composition passes pixel-level overlay review. Existing broad grouped layers remain static paint-under/composite candidates, not independent organ cutouts.

## Exit criteria

This work is complete only when the selected cultivar profile, source landmarks, branch organ model, rig anchors, deterministic replay, dense-GDD tests, occlusion tests and full-resolution watercolor reconstruction all agree. A green CI run alone does not approve the art reconstruction.
