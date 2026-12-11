# Cut-out Watercolor Prototype — 2026-12-11

## Purpose

A runnable visual extension of the independent Growth Lab. It tests the minimum Petalya presentation pipeline:

`natural phenology input → evaluateCanonicalPlant → stable organ model / visual channels → cut-out SVG renderer`

It does not write to Garden and does not introduce a virtual lifecycle.

## Local route

Run `pnpm dev` and open:

- `http://localhost:3000/dev/growth-lab/cutout`
- Existing Growth Lab links to this route from its header.

## Implemented in this prototype

- Uses the same `evaluateCanonicalPlant` snapshot as the existing Growth Lab.
- Uses canonical stem, leaf, cotyledon and flower descriptors; the renderer does not calculate organ counts or phenology.
- Organ groups are separately positioned from canonical anchors.
- Stem outline uses SVG path-length reveal.
- Leaf outline and midrib reveal follow each organ's unfold channel; fill opacity increases as the leaf unfolds.
- Flower head transitions from a compact bud-like silhouette toward a radial open flower using canonical flower channels.
- Leaf groups have very low-amplitude local sway. The wind control changes animation speed only; it does not change the growth state.
- Day and GDD controls use the single natural reference profile. GDD overrides calendar fallback.
- Seed remains deterministic and affects the canonical individual variation.

## Explicit limitations

- This is a vector watercolor *style study*, not finished watercolor artwork.
- The current leaf motion is a simple SVG group rotation, not a production mesh deformation rig.
- There are no authored cut-out PNG layers, painted overlap extensions, or artist-approved pivot/occlusion masks yet.
- The flower is a compact radial study, not a botanical reconstruction of individual ray floret anatomy.
- The 119-day calendar and GDD thresholds are North Dakota regional references, not universal cultivar timing.
- The renderer must not become the source of botanical truth; all biological values remain in the canonical state.

## Next visual acceptance checks

1. Compare the same seed at 0, 10, 28, 46, 71, 86 and 119 reference days.
2. Check that the stem reveal is continuous and that each leaf appears at its stable anchor.
3. Check that leaf outline and midrib reveal do not create detached strokes.
4. Check flower bud-to-open transitions for abrupt scale changes and petal intersections.
5. Replace vector placeholders with authored watercolor layers only after the layer/pivot/overlap handoff has been reviewed.

## Safety boundary

This prototype is a route under `app/dev/growth-lab`. It is not linked into the production Garden lifecycle or persisted plant state.
