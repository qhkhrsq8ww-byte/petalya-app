# Petalya Sunflower Organ Geometry & Posture Acceptance V1

Status: implementation acceptance contract; visual thresholds are engineering gates, not botanical measurements.

## Findings that triggered this revision

The rig already exports paired leaf contours and a centerline. A renderer that draws leaves from only `length` / `widthRatio` or a generic ellipse discards this geometry and makes distinct leaves look like scaled copies. The rig's earlier posture deformation was also too conservative for reliable recognition at normal display size.

## Canonical separation

- Canonical biological state is evaluated once and is immutable across presentation postures.
- Flourishing, Poised and Resting are presentation overrides applied to the same canonical snapshot.
- All three poses must retain the same `stateHash`, biological age, GDD, phenology stage and organ IDs.
- Their `poseHash`, stem centerline, leaf rotations and deformed leaf contours must differ.

## Leaf geometry contract

Every leaf organ exports:

- stable organ ID, parent stem node and attachment anchor;
- local-space paired left/right contours, centerline and outline stations;
- independent length, maximum width, petiole length, unfold and senescence channels;
- node-specific geometry and continuous age-dependent development.

The current contour generator defaults to 24 intervals (25 paired samples). SVG/Canvas/mesh renderers MUST draw the exported contour points in leaf-local coordinates, close the two contours at the tip and petiole base, and apply the rig transform around the petiole-base pivot. They MUST NOT replace the contour with a generic ellipse or infer width from a single global constant.

## Three-state perceptual gates

At a fixed mature checkpoint (GDD 1749 / same seed):

- biological `stateHash` remains identical for all three states;
- Flourishing-to-Resting terminal stem anchor displacement is at least 45 px on the 1024 px engine canvas;
- the same leaf's droop channel differs by at least 0.25;
- the same leaf's local rotation differs by at least 0.20 rad;
- deformed contour span is measurably wider in Flourishing than Resting;
- all anchors remain connected and all values remain finite.

These are minimum legibility gates. They do not authorize changing biological age, GDD or organ identity to manufacture a posture effect.

## Visual QA

A line-art proof must display the exported contours, not substitute shapes. The review set must show:
1. the same seed and GDD in all three postures side-by-side;
2. at least four biological checkpoints in the same posture;
3. close-ups of lower, middle and upper leaves;
4. attachment overlays proving every petiole remains connected to its declared stem node;
5. replay of the same seed yielding identical pose hashes.

## Explicit non-goals

This revision does not claim that the current 12-leaf morphology is calibrated to a particular cultivar, does not implement axillary branches or secondary capitula, and does not certify the watercolor renderer. Those remain separate work items with their own provenance and visual acceptance.
