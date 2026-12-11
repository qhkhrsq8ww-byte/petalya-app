# Petalya Botanical Engine — Complete Organ-Rig Delivery Plan

Branch: `docs/petalya-botanical-engine-v1.1`  
Species slice: `Helianthus annuus`  
Delivery scope: one complete engine-to-Figmake spatial handoff cycle  
Production Garden: out of scope; do not merge without explicit approval.

## Product decision

Preserve the original high-fidelity organ-level watercolor direction. Do not reduce visual quality to accommodate the current prototype limitation. Figmake cuts and layers the approved artwork; the engine owns botanical positions and time-varying transforms.

## Work packages and exit gates

### P0 — Freeze the contract and diagnose the failed cut-out test
- Record why the prior cut-out trial failed: incomplete registration, asset-local pivots, overlap / paint-under metadata and missing per-stage pose export.
- Keep the failed demo as a diagnostic surface, not an accepted production renderer.
- Freeze ownership boundaries and coordinate conventions.
- Exit: the engine and Figmake use one coordinate system and stable organ IDs.

### P1 — Build the spatial rig pose exporter
- Export every stem segment, node anchor, cotyledon, leaf, flower head, bract, ray floret, disc floret and root with stable IDs.
- Export attachment IDs, positions, rotations, scales, opacity, depth, semantic pivot role, visual channels and canvas-space coordinates.
- Keep asset pixel pivots / bounds in the Figmake manifest; these cannot be guessed before the cut artwork exists.
- Exit: same seed + GDD + posture gives byte-stable pose output.

### P2 — Make three postures independently evaluable
- Support flourishing, poised and resting at the same age / GDD.
- Bound posture deltas to pose channels only.
- Do not change phenology, age, GDD, organ identities, leaf sequence or senescence chronology.
- Exit: all three pose variants have identical organ IDs and biological metadata but distinct presentation pose hashes.

### P3 — Add reference fixture exporter
- Export the full VE, V4, V8, V12, V16, V20, R1, R2, R3, R4, R5.1, R5.5, R6, R7, R8 and R9 reference checkpoints × three postures.
- Include the North Dakota GDD provenance warning.
- Exit: Figmake receives a repeatable JSON coordinate pack without manually reading code.

### P4 — Automated spatial and continuity tests
- Verify unique stable IDs, correct counts, finite transforms, canvas conversion, deterministic order, posture independence and arbitrary fractional GDD samples.
- Test attachment continuity and bounded motion across adjacent GDD samples.
- Exit: tests cover every organ family and the complete natural reference sequence.

### P5 — Figmake production handoff
- Provide asset naming, alpha edge, source canvas registration, pixel pivot, paint-under, occlusion and manifest requirements.
- Require a layered preview and pivot overlay; reject guessed coordinates and damaged cut-outs.
- Exit: Figmake can deliver assets without deciding botanical placement.

### P6 — Integration acceptance (after Figmake returns assets)
- Import the cut pack into the research renderer.
- Overlay engine anchors / pivots / bounds.
- Compare each composite against the approved source art.
- Scrub the entire life cycle and all three postures.
- Exit: no connection gaps, misplaced organs, z-order errors or unexplained jumps.

## Known scientific / art calibration boundary

The current sunflower topology and many numeric shape values remain prototype art-direction controls. The GDD calendar is a North Dakota regional reference (base 44°F / 6.7°C), not universal cultivar timing. Do not label unvalidated geometry as measured botany. Calibrate shape envelopes against the selected sunflower cultivar / approved source illustration when available.

## Current status

- P0: documented.
- P1: first implementation added: per-organ pose transforms, exact petiole anchors, shared stem centerline, segment start/end joints, canvas-space coordinates and deterministic pose hash.
- P2: explicit flourishing / poised / resting override added without changing biological metadata.
- P3: fixture exporter added for all 17 botanical checkpoints (including planting) plus 16 midpoint samples × three postures; CI publishes the generated JSON artifact.
- P4: automated tests added for stable IDs, coordinate conversion, posture independence, deterministic replay, finite values, continuity samples and internode joint alignment; awaiting the latest CI run.
- P5: Figmake handoff specification added with asset naming, alpha, pivot, crop-offset, parent-node, paint-under and manifest rules.
- P6: blocked on actual Figmake cut-out assets and source-art review; this is an explicit external dependency, not marked complete.
