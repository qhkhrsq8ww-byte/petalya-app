# Sunflower 02 · Emergence · Three Living States

The externally generated Flourishing and Resting candidates established the
approved emotional directions, but their smooth rendering did not match the
other lifecycle paintings. They are retained unchanged under `source/` as
motion references only.

Final states are rebuilt exclusively from the approved
`public/assets/sunflower-02-emergence.png` painting:

1. The two cotyledons are separated from the stem and central true-leaf bud.
2. Each cotyledon turns about the original node at `(627, 1022)`.
3. The central bud and main stem retain the approved painting.
4. The whole plant may lean very slightly about the fixed stem base.
5. Poised is the formal asset itself, byte for byte.

No pixels are generated or redrawn.

## Emotional direction

- **Flourishing**: both cotyledons lift, open and become slightly fuller.
- **Poised**: the approved painting unchanged.
- **Resting**: the right cotyledon settles clearly, the left relaxes only a
  little, and the stem leans slightly. The plant remains healthy and emerging.

## Outputs

- `final/sunflower-02-{flourishing,poised,resting}.png`
- `final/*-paper.png`
- `final/sunflower-02-three-states.png`
- `final/build-log.json`

The build log records input/output hashes, source formats, canvas placement,
alpha bounding boxes, and the formal asset hash before and after processing.

Rebuild:

```sh
cd art/sunflower/living-states-02
python3 build_states.py
```
