# Sunflower 03 · Leaf Development · Three Living States

Review-only working set. Stage 03 is not mapped into the rest of the app yet.

## Source

- Approved Poised painting: `public/assets/sunflower-03-leaves.png`
- Canvas: 1200×1500 RGBA
- Source SHA-256 is recorded and checked before/after each build in `final/build-log.json`.

## Identity held fixed

- Six true leaves, two cotyledons, and the apical new-leaf cluster.
- Original nodes and phyllotaxy.
- Main stem direction and stem-base anchor.
- Original watercolor pixels only; nothing generated or redrawn.

## States

- **Flourishing**: opposite leaf pairs lift and open, with modest blade growth and warmer, fuller colour.
- **Poised**: the approved painting itself, unchanged.
- **Resting**: leaf directions loosen unevenly; some lift while others settle. Colour is quieter without a grey filter. It is not wilt, disease, drought, or decline.

## Files

- `final/sunflower-03-{flourishing,poised,resting}.png`: transparent state paintings.
- `final/*-paper.png`: neutral-paper inspection copies.
- `final/sunflower-03-three-states.png`: side-by-side review board.
- `final/build-log.json`: source/output hashes, bounding boxes, parts, and parameters.

Rebuild:

```sh
cd art/sunflower/living-states-03
python3 build_states.py
```
