# Petalya Visual State Alignment — Implementation Brief

**Date:** 2026-12-11  
**Target branch:** `docs/petalya-botanical-engine-v1.1`  
**Scope:** isolated Growth Lab only; do not change Garden lifecycle or production plant artwork.

## Problem statement

The Growth Lab already has a deterministic growth evaluator and organ descriptors, but the renderer applies some parameters inconsistently or incompletely. This is a state-to-visual contract problem, not simply a lack of more animation parameters.

The final Petalya product target remains watercolor 2D. The current Three.js/R3F scene is a research renderer used to validate continuous botanical state and spatial relationships; it is not the final art direction.

## Verified current code surface

- `src/botanical/core/growth.ts`: `evaluateGrowth({ seed, ageDays, environment })` returns deterministic growth state, including `leafUnfold`, `budScale`, `flowerOpen`, `senescence`, rhythm response and color parameters.
- `src/botanical/core/organs.ts`: `describePlantOrgans(growth)` derives stem, roots, cotyledons, individual leaves and flower descriptors.
- `app/dev/growth-lab/Plant3D.tsx`: constructs procedural geometry and maps organ values to transforms/materials.
- `app/dev/growth-lab/GrowthLab.tsx`: exposes day, seed and normalized rhythm controls.

## Specific mismatches confirmed in renderer

1. **Stem / anchor consistency:** stem segments use accumulated internode lengths and lean offsets, but the flower anchor uses a separate simplified lean offset. Leaf anchors are calculated as ratios against total stem height. These separate calculations can cause attachments to drift as the plant grows.
2. **Leaf unfolding:** width is multiplied by `0.28 + unfold * 0.72`, while leaf length already includes an unfold-dependent factor in `describePlantOrgans`. This couples two visual dimensions and can make early leaves disproportionately small. Droop, rotation and petiole scaling also share one transformed group, so changing one parameter changes several apparent dimensions.
3. **Bud-to-anthesis transition:** `budScale` and `openness` are independently derived. In the renderer, the green bud shrinks/fades as `open` rises, but petal radius, petal scale and disc visibility use different formulas. This can create gaps or abrupt silhouette changes around the bud-to-flower transition.
4. **Petal articulation:** `open` primarily changes petal scale and radial placement. There is no explicit per-ray-floret rest angle, opening angle, curl, or gravity response. Thus the numeric openness value is not a faithful description of the visible opening state.
5. **Color semantics:** hue and saturation exist, but renderer material color is assembled as one shared HSL color and senescence is applied as a broad lerp. There is no organ-/region-level color progression or calibrated watercolor palette mapping.
6. **Disc florets:** instanced florets have a radial anthesis calculation, but their per-floret data is generated in the renderer rather than consumed from stable organ IDs/descriptors. This makes independent biological state, replay diagnostics and future 2D correspondence harder.
7. **Environment/soil semantics:** the environment currently contains normalized light, water-like and temperature-like symbolic cues. In particular sleep maps to a water-like care-rhythm cue, not measured soil moisture. Do not label it as actual soil water content or use it to depict literal soil moisture without a separate explicit soil model.

## Required architecture

Keep four distinct layers:

1. **Growth Engine** — pure deterministic biological/product state from species, seed, age and permitted symbolic environment inputs.
2. **Organ Model** — stable organ IDs and organ-local continuous values (leaf emergence/unfold/turgor/senescence; ray-floret opening/curl/abscission; disc-floret anthesis/maturity/seed fill; stem internode length and node positions).
3. **Visual Rig** — maps organ-local state into explicit visual channels without changing biological state.
4. **Renderer** — consumes the Visual Rig through either the research 3D renderer or the eventual watercolor 2D renderer.

No renderer may calculate age, stage, health or biological transitions. No animation history may affect canonical state. Intra-day motion (wind, subtle breathing) remains presentation-only and deterministic from seed plus local time.

## Visual Rig contract (proposed)

All normalized channels must be finite and clamped to [0,1]. Angles and lengths use documented units. A visual channel must not silently reuse a biological field with a different meaning.

| Organ / region | Canonical visual channels | Source semantics |
|---|---|---|
| Stem / internode | `length`, `taper`, `lean`, `curvature`, `visibility` | internode lengths, plant posture, node positions |
| Leaf (stable organ ID) | `emergence`, `unfold`, `spread`, `curl`, `droop`, `turgor`, `senescence`, `hue`, `saturation` | organ descriptor and leaf response |
| Bud / involucre | `budVolume`, `bractSpread`, `visibility` | bud development and bract scale |
| Ray floret (stable ID) | `opening`, `openingAngle`, `curl`, `droop`, `length`, `abscission`, `hue`, `saturation` | anthesis progress, floret index/position, senescence |
| Disc floret (stable ID) | `anthesis`, `maturity`, `seedFill`, `visibility`, `hue` | radial position and disc maturity |
| Whole flower head | `headScale`, `headTilt`, `headDroop`, `receptacleScale` | flower organ and posture |
| Ground / pot presentation | `surfaceTone`, `shadowSoftness`, `careRhythmCue` | presentation state only; not literal soil moisture |

Avoid a single global `openness` that drives all flower geometry. Keep bud volume, bract spread, ray-floret opening, disc anthesis and head posture independently inspectable while deriving them from one continuous developmental timeline.

## Mapping rules

- Every mapping is a pure function of the current canonical state and stable organ ID.
- No random calls during rendering. All variation is seeded and generated upstream.
- Separate shape channels: changing leaf droop must not change leaf length or width; changing petal opening must not change petal count or base length.
- Use continuous curves with explicit onset, plateau and senescence windows. Use hysteresis only where a real state boundary requires it; do not use stage labels as the primary animation driver.
- Use one shared spatial transform hierarchy for stem centerline, nodes, petiole anchors and flower-head anchor.
- Visual colors must be calibrated against approved stage references, not arbitrary HSL values alone.
- Keep symbolic human rhythm effects subtle and bounded. They influence fictional vigor/posture/appearance, not literal plant water/light/temperature measurements.

## Golden-frame validation matrix

Capture same-seed renders and state/rig JSON for:
- day 0, 2, 5, 7, 12, 20, 26, 35, 45, 54, 58, 64, 70, 77, 80;
- transition windows around germination/emergence, first true leaves, bud initiation, first ray opening, full anthesis, disc maturation and senescence;
- neutral, low and high movement/sleep/heart-rate-trend inputs;
- at least three seeds at identical age and environment.

Automated assertions:
- repeated input produces identical growth, organ and visual-rig JSON;
- all normalized channels are finite and in range;
- stable organ IDs and counts do not flicker across adjacent ages (visibility changes continuously);
- no negative lengths/scales or NaN/Infinity transforms;
- organ anchors remain attached to their parent node across the timeline;
- adjacent-day silhouette deltas are bounded except at explicitly modelled emergence/abscission events;
- changing one visual control in a fixture changes only its intended transform/material channels.

## Implementation order

1. Add a renderer-independent Visual Rig type and pure mapping module; do not alter `evaluateGrowth` semantics.
2. Add organ-level visual channels and tests, beginning with stem/node/leaf anchors.
3. Wire the R3F renderer to consume the Visual Rig rather than rebuilding formulas inside JSX.
4. Add per-ray-floret and per-disc-floret stable descriptors; remove renderer-generated biological progression.
5. Add golden-frame screenshot and JSON regression checks.
6. Once state-to-rig alignment is stable, implement the same contract in a watercolor 2D renderer. Keep the 3D scene as a diagnostic renderer.

## Acceptance gate

Do not call the visual alignment fixed merely because typecheck/build pass. It is fixed only when the golden-frame timeline has no attachment drift, no bud-to-bloom discontinuity, no unexplained organ-scale coupling, and the rendered silhouette/color progression agrees with the stage reference set.

## Natural phenology and watercolor adapter update

- `evaluateGrowth` accepts `thermalTimeGdd`; NDSU's published VE–R9 thresholds at base 44°F / 6.7°C drive stage and continuous development curves.
- When GDD is not supplied, calendar age is interpolated through the same regional reference table and explicitly labelled `regional-calendar-fallback`.
- The canonical snapshot exposes a keyframe index/progress derived from GDD landmarks. The watercolor adapter consumes this selection and swaps the eight authored full-plant poses; it does not infer biological stages.
- The current 2D adapter is intentionally pose replacement only. Per-organ cut-out layers, line/vein path reveals and local mesh deformation remain the next visual implementation step.

## Guardrails

- Do not merge this research work into Garden.
- Do not reintroduce an accelerated virtual cycle. Use one natural-reference lifecycle; the current 119-day North Dakota calendar profile is regional only.
- Do not treat the 119-day North Dakota regional calendar reference as a universal cultivar schedule.
- Do not use sleep as measured soil moisture or health data as direct plant physiology.
- Do not let the 3D placeholder define the final watercolor 2D visual style.
