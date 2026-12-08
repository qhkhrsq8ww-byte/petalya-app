# Sunflower 07 & 08 · Three Living States

Flourishing and Resting for stage 07 Seed Development and stage 08 Maturation
are made only from each approved Poised painting's pixels. Poised is copied
byte for byte.

Method (shared with the verified 05 build):

- One continuous mesh deformation per state, so no layer seams or residues.
- Each flower head, side branch and leaf has a soft polygon weight and moves
  progressively from its own attachment point.
- A protection mask keeps the main stem in place; only the stem-base anchored
  whole-plant lean moves it.
- Head count, maturity, leaf count, colouring, canvas and anchor stay unchanged;
  colour shifts are subtle and only support the posture.

Like stage 06: Flourishing lifts the heads and opens leaves upward and outward;
Resting lets the heads settle lower and loosens the leaves unevenly, without
extra wilting, disease or damage.

```sh
cd art/sunflower/living-states-07-08
python3 build_states.py
```
