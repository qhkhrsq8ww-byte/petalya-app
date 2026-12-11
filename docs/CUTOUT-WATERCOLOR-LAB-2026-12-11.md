# Cut-out Watercolor Lab — Organ Rig Extension

Date: 2026-12-11  
Route: `/dev/growth-lab/cutout`  
Scope: isolated research surface; no Garden integration.

## What this extension implements

- The renderer consumes one `CanonicalPlantState`; it does not call the growth evaluator.
- Stem, cotyledons, true leaves, roots, flower bracts, ray florets and disc florets are separate SVG groups.
- Each true leaf is attached at its canonical stem-node anchor and has a nested local-motion group. The outer transform owns attachment rotation and unfolding; the inner group owns the subtle wind sway. This avoids CSS transforms replacing the SVG transform attribute.
- Ray-floret count comes from `organs.flower.rayFloretCount`; disc florets are drawn from stable `organs.discFlorets` descriptors rather than a renderer-created biological array.
- Roots use canonical taproot/lateral-root descriptors.
- The optional rig overlay displays stem-node pivots, leaf attachment anchors and the flower-head anchor.
- Line reveal is a presentation mask only; it does not advance biological time.

## Inspect locally

1. Open `/dev/growth-lab/cutout`.
2. Move the natural-age or GDD slider to inspect germination, vegetative growth, bud, anthesis and maturity.
3. Enable **显示器官锚点 / Pivot** to inspect attachment points.
4. Move **叶片局部风动** to test subtle motion independently from phenology.
5. Toggle **线稿沿路径显现** to compare line-first reveal with the filled organ pose.

## Deliberate limitations

- The current shapes are vector watercolor-style placeholders, not approved hand-painted source artwork.
- The flower-head pose is still procedural. Bud-to-anthesis silhouette replacement artwork is not yet integrated.
- Leaf sway is a small rigid cut-out rotation, not a mesh deformation solver.
- There are no Figma-authored paint-under regions, overlap patches or production pivots yet. The debug anchors are technical attachment references only.
- Botanical numeric timing remains a North Dakota regional reference with GDD preferred; it is not a universal cultivar model.

## Acceptance for this slice

- All biological organ counts and stable identities come from canonical state.
- Rendering the same canonical state must not mutate or recompute the state.
- Local motion controls cannot alter age, GDD, organ counts or state hash.
- Garden remains unchanged.
