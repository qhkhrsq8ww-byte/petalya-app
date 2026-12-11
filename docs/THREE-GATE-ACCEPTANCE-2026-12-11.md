# Petalya: Biological, Visual and Renderer-Consistency Acceptance

**Date:** 2026-12-11  
**Scope:** sunflower Growth Lab research branch only. No Garden lifecycle, production artwork, or user-facing health semantics are changed by this specification.

## Decision

Three independent gates are mandatory. Passing one never implies passing another:

1. **Biological credibility** — species phenology, organ emergence, flowering and senescence have traceable evidence, declared growing conditions and uncertainty.
2. **Visual / art integrity** — attachment geometry and silhouette are correct, while the watercolor artwork retains its original brushwork and overlap structure.
3. **Cross-renderer consistency** — every renderer consumes the same canonical growth + organ state; renderers may transform presentation, never recalculate biology.

A build, screenshot, or attractive image is not evidence that all three gates passed.

## Gate A — biological evidence and uncertainty

### Evidence hierarchy

- Prefer peer-reviewed species-specific studies and established crop-stage systems.
- Use university extension / government agronomy publications for operational stage definitions and region-specific reference ranges.
- Record the exact source, cited claim, species/cultivar context, geographic and seasonal conditions, time basis (calendar days vs growing-degree days), and uncertainty.
- Treat visual references and demo fixtures as art/design inputs only unless independently supported by botanical evidence.
- Do not infer a universal day number from a stage code. Stage is observed by morphology; calendar timing varies with genotype and environment.

### Sunflower reference framework

The NDSU Sunflower Production Guide reproduces the Schneiter & Miller (1981) sunflower stage system:

- VE: emergence; first true leaf is under 4 cm.
- V stages: count true leaves at least 4 cm long.
- R1: terminal bud forms a miniature floral head.
- R2/R3: bud elongation relative to the nearest leaf.
- R4: inflorescence begins to open and ray flowers become visible.
- R5.x: flowering begins and is subdivided by the proportion of the disc area flowering.
- R6: flowering complete; ray flowers wilt.
- R7–R9: head-back/bract color progression; R9 is physiological maturity.

The same NDSU guide's regional example lists approximate planting-to-stage calendar days of VE 10, R1 46, R4 71, R5.1 73, R6 84 and R9 119. These are **not universal constants**. The guide explicitly notes genotype and growing-season environment affect development, and supplies growing-degree-day values as an alternative time basis.

### Current Growth Lab fixture audit

The growth engine now accepts accumulated GDD using the NDSU Table 1 stage thresholds (base 44°F / 6.7°C), and converts that thermal time to a reference-day coordinate for organ animation. When actual GDD is unavailable, the Growth Lab calendar slider uses the North Dakota regional calendar-day profile as a labelled fallback. Organ geometry and the symbolic human-rhythm appearance cues remain prototype/art-direction parameters.

Therefore:
- Use the single 119-day North Dakota regional calendar reference as an initial reference profile; do not expose an accelerated virtual cycle.
- Do not treat the North Dakota regional day or GDD values as universal thresholds for every cultivar or location.
- Do not promote normalized organ geometry and symbolic appearance cues as validated botanical measurements.
- Treat human rhythm inputs as fictional product presentation cues. They are not measured plant environment and must not be represented as direct physiology.

### Required species-parameter provenance record

Every future calibrated parameter set must include:

| Field | Required content |
|---|---|
| parameter | Exact parameter / curve / stage boundary |
| value | Value, range, or curve knots, with units |
| source | DOI, publication, extension URL, dataset or expert record |
| claim | What the source actually supports |
| conditions | Cultivar/genotype, location, season, temperature/GDD basis, cultivation |
| uncertainty | Range, confidence, sample limitation, or unknown |
| status | demo, literature-range, expert-reviewed, or validated |
| visualUse | Whether it may drive visual timing or only a comparison fixture |

Unknown provenance is not silently upgraded. A parameter with unknown conditions remains demo-only.

### First evidence-backed milestones to calibrate

Use observed morphology, not calendar day alone:
- VE and true-leaf counting (4 cm criterion).
- R1 terminal bud initiation.
- R2/R3 bud separation and elongation.
- R4 first visible ray florets.
- R5.1–R5.9 disc-flowering fraction.
- R6 end of flowering / ray-floret wilting.
- R7–R9 head-back and bract color progression / physiological maturity.

The existing eight artwork frames are not a botanical dataset. Map each image to a stage only after its visible morphology has been checked against the stage definitions.

## Gate B — watercolor-preserving animation and Figma handoff

### Animation principle

Do **not** convert the whole watercolor plant into a fully separated skeletal puppet.

Use the eight whole-plant watercolor illustrations as the primary stage keyframes / visual authority. Preserve their original composition, brush texture, edge behavior and organ overlap. Add only local, low-amplitude rigs where continuous motion materially improves the transition:

- stem / internode extension and controlled reveal;
- leaf petiole pivot and limited leaf spread/curl;
- flower-head / receptacle tilt;
- selected ray-floret or disc-region reveal/opening where the original artwork supports it.

The whole-plant illustration remains the base image. Do not independently animate every leaf and every petal by default.

### Reveal and overlap rules

- New growth appears through a directional or organ-shaped mask reveal, not by stretching a finished watercolor organ from zero size.
- A moving leaf/petal cut edge must remain hidden beneath the stem, petiole, receptacle, involucre or neighboring organ.
- Each separated layer must include an overlap / repaint margin. No cut boundary should sit exactly on a visible contour or merely touch an adjacent layer.
- Keep an original uncut reference layer for comparison and restoration.
- Between distant whole-plant stages, do not crossfade the full images; ghosted duplicate silhouettes are likely. Use short transitions only between adjacent stages.
- Bud-to-bloom needs additional intermediate states or a locally authored flower-head transition; it must not be a long dissolve between closed bud and full flower.
- If a local rig degrades watercolor texture or exposes seams, prefer the nearest intact stage illustration plus a controlled reveal.

### Required Figma delivery package

Each stage and rigged organ must include:
- original full-plant reference (locked, unmodified);
- transparent base and separated layers where needed;
- stable layer IDs and explicit hierarchy;
- pivot coordinates and attachment coordinates in a shared artboard coordinate system;
- parent / child relationship and intended transform constraints;
- z-order and occlusion map;
- hidden overlap / repaint region (mask or annotated bounds);
- reveal-mask direction and intended onset/offset;
- original crop and scale metadata;
- source artwork, revision, and approval status;
- before/after preview at the same artboard size.

Suggested hierarchy:
PlantRoot > Stem > Internodes/Nodes > Petioles > Leaves;  
PlantRoot > FlowerHead > Receptacle > Involucre/Bracts > RayFlorets/DiscRegion.

This is a handoff contract, not a mandate to split every organ into a separate image.

## Gate C — canonical state shared by all renderers

### Single source of truth

For a given species + seed + age/time + environment, evaluate exactly once:

CanonicalPlantState = { growth, organs, visualRig, stateHash }

- growth contains deterministic engine outputs and provenance / fixture identity.
- organs contains stable organ IDs, counts, parent relationships, dimensions and anchors.
- visualRig contains renderer-neutral channels and attachment points.
- stateHash is derived from the complete canonical payload, not just a subset of growth scalars.

3D research, watercolor 2D, debug overlays, exports and screenshot tests all receive the same immutable object. A renderer may calculate pixels, local display transforms and presentation-only wind; it may not call evaluateGrowth, infer stage, add/remove organs, invent floret progress or calculate biological anchors.

### Same-state cross-renderer test

For identical inputs, serialize canonical JSON once and pass the same object to each renderer adapter. Compare:

1. stable organ IDs, counts and parent IDs;
2. shared anchor coordinates in normalized plant/artboard space;
3. silhouette landmarks (stem tip, node positions, leaf tips, flower-head center and outer ray boundary);
4. developmental summary (stage code, emergence, bud state, anthesis fraction, maturity and senescence);
5. state hash / canonical JSON byte-for-byte equality before renderer-specific presentation.

Pixel equality is not required: 3D and watercolor have different materials and art language. The biological and attachment inputs must match. Renderer-specific geometry and paint may differ within documented tolerance.

### Required invariants

- The same input always yields identical canonical JSON and hash.
- Both renderers receive the same state object/hash for the same fixture.
- Organ IDs/counts do not change between renderers.
- Anchors are renderer-independent and use documented normalized coordinates / units.
- Renderers cannot import the growth evaluator or species phenology curves.
- Any presentation-only motion is excluded from canonical biological state and does not alter age, stage or organ descriptors.

## Implementation sequence

1. Add source/provenance and uncertainty records for the current sunflower demo parameters; mark unsupported values demo-only.
2. Introduce one renderer-neutral canonical state builder that evaluates growth, organ descriptors and visual channels once.
3. Change the 3D renderer to accept canonical state as a prop; remove its internal biological evaluation.
4. Add same-seed / same-age canonical JSON fixtures and stable organ/anchor assertions.
5. Add a watercolor 2D adapter that consumes this exact canonical object; begin with whole-plant keyframes and sparse local rigs.
6. Build the Figma layer/pivot/occlusion/overlap handoff specification and validate it against the eight existing illustrations.
7. Only after source review and expert calibration may any species curve be labelled literature-backed or validated.

## References

1. North Dakota State University Extension, [Sunflower Production Guide (A1995)](https://www.ndsu.edu/agriculture/extension/publications/sunflower-production-guide), especially Table 1 (regional GDD/calendar-day examples) and Table 2 (VE/V/R stage definitions; based on Schneiter & Miller 1981).
2. Schneiter, A.A. & Miller, J.F. (1981). "Description of Sunflower Growth Stages." Crop Science 21: 901–903. DOI: [10.2135/cropsci1981.0011183X002100060024x](https://doi.org/10.2135/cropsci1981.0011183X002100060024x).
3. Montana Climate Office, [Growing Degree Days Calculation — Sunflower Growth Stages](https://climate.umt.edu/mesonet/ag_tools/gdds/), for GDD basis and caveats around emergence / seedbed conditions.
4. ACIAR, [Sunflower Production Guide for Cambodian Conditions](https://www.aciar.gov.au/sites/default/files/legacy/sunflower_171_lr.pdf), stage definitions adapted from Schneiter & Miller 1981.

## Guardrails

- Research branch only; no Garden changes.
- The 119-day profile is a North Dakota regional example, not a universal botanical life-cycle constant. Actual local temperature history should supply accumulated GDD whenever available.
- There is no 35-day virtual mode. Product and Growth Lab use one natural-reference lifecycle; its 119-day value is a regional example and must be replaced by cultivar/location GDD calibration when available.
- No full-plant watercolor skeletal deformation as the default.
- No renderer-specific biology; one canonical state for every renderer.
- Do not claim expert review until an identified botanist / agronomist has actually reviewed the relevant parameter set.
