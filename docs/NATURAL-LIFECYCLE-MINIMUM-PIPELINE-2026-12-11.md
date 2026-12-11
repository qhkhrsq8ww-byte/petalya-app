# Petalya Natural Lifecycle + Minimum Rendering Pipeline

**Decision date:** 2026-12-11  
**Branch:** `docs/petalya-botanical-engine-v1.1`  
**Scope:** sunflower Growth Lab and product lifecycle contract. This decision does not authorize a merge to the production Garden.

## Product decision

- Remove the 35-day accelerated / virtual lifecycle entirely.
- Keep one natural-reference lifecycle and one deterministic plant clock.
- The first reference profile uses the North Dakota State University sunflower guide's regional planting-to-stage calendar example: VE 10d, V4 20d, V8 28d, R1 46d, R2 61d, R3 67d, R4 71d, R5.1 73d, R5.5 77d, R6 84d, R7 86d, R8 104d, R9 119d.
- The 119-day figure is a regional reference, not a universal species constant. Cultivar, sowing conditions, temperature and season shift actual timing. The stage system (VE, V, R1-R9) is the biological reference; calendar days are only the first usable calibration profile.
- The engine now accepts accumulated GDD and maps published NDSU stage thresholds to phenology. The Growth Lab calendar slider is an explicit regional-calendar fallback; production fidelity requires feeding accumulated GDD derived from the plant's actual local daily temperature history. Do not use human rhythm proxies as ambient temperature.

## Human rhythm boundary

Movement, sleep and heart-rate trend are symbolic presentation cues only. They may make small bounded differences to leaf vigor, turgor, posture and flower palette. They must not accelerate the natural clock, change the phenology stage date, or claim to measure actual light, soil water or ambient temperature.

## Minimum pipeline

1. One deterministic natural clock: seed + accumulated GDD (preferred), with elapsed calendar age as a clearly labelled regional fallback.
2. One canonical state: phenology + stable organ descriptors + renderer-neutral anchors/channels.
3. One organ model: stem internodes, roots, cotyledons, leaves, flower head, ray florets and disc florets.
4. One renderer contract: renderers consume canonical state and cannot calculate biology.
5. First visual proof: eight whole-plant watercolor key poses; cut-out layers only where movement is needed; directional line/reveal masks for new organs; low-amplitude local mesh deformation for selected leaves/stem; replacement poses for silhouette-changing bud-to-bloom and maturity transitions.
6. Keep 3D as a diagnostic view only. It must not set final watercolor style or biology.

## Visual production rules

- Do not rig the whole plant as a skeleton.
- Keep the intact watercolor illustration as the base image and source-of-truth composition.
- Split only organs that need motion. Every cut layer gets a fixed pivot, attachment ID, z-order, occlusion note and hidden overlap/repaint margin.
- Draw stem and leaf-vein growth with path reveal where practical; fill each organ with a separate directional mask after its outline closes.
- For large silhouette changes, use authored intermediate poses / replacement images, not long crossfades or large bitmap stretches.
- If deformation blurs watercolor texture or exposes a seam, fall back to the intact nearest key pose.

## Acceptance

- Same seed + same age + same profile + same rhythm inputs produce byte-identical canonical JSON and state hash.
- Rhythm inputs never change age, stage boundaries or flowering/maturity dates.
- Organ IDs and anchors remain stable across the complete 0-119 day reference.
- 2D and 3D receive the same canonical state object; renderers do not infer organ emergence or phenology.
- The 2D proof shows continuous emergence/reveal and controlled transitions while preserving the source watercolor texture.
- No Garden merge until build, tests, visual checks and botanical review pass.

## Sources

- NDSU Extension, [Sunflower Production Guide](https://www.ndsu.edu/agriculture/extension/publications/sunflower-production-guide): regional calendar / GDD examples and stage definitions.
- Schneiter & Miller (1981), [Description of Sunflower Growth Stages](https://doi.org/10.2135/cropsci1981.0011183X002100060024x): morphology-based stage framework.
- OpenToonz, [Plastic Tool documentation](https://opentoonz.readthedocs.io/en/latest/create_animations_using_plastic_tool.html): production reference for localized mesh/rig deformation.
- Rive, [Meshes documentation](https://rive.app/docs/editor/manipulating-shapes/meshes): runtime reference for localized mesh deformation.

