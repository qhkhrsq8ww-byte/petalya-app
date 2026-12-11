# Sunflower Leaf Geometry Contract v1

## Purpose

The rig must export more than a leaf pivot plus a uniform scale. Each sunflower leaf now carries explicit local-space contour samples so renderers can draw and deform the actual organ silhouette.

## Geometry payload

Each `leaf` organ in `PlantRigPose.organs` exports `geometry`:

- `coordinateSpace: leaf-local-x-forward`
- `length`, `maximumWidth`, and `petioleLength`
- paired `leftContour` and `rightContour` samples
- `centerline` samples
- normalized `stations` with longitudinal position, half-width and center offset

The contour is renderer-neutral. SVG, Canvas, WebGL and a future watercolor cutout renderer can consume the same geometry. Coordinates are local to the petiole pivot; they must not be confused with plant-canvas coordinates.

## Biological inputs

The geometry builder consumes per-leaf values from the canonical organ model:

- length and width ratio
- unfold progress
- node position
- turgor
- senescence
- petiole length

Width development follows unfolding; mature width varies by node; senescence can narrow and curl the contour. These are prototype morphology controls, not measured cultivar-specific botanical measurements. Provenance remains explicitly art-direction-only until calibrated against a named cultivar and source dataset.

## Posture separation

Posture deformation is applied after canonical biological geometry is built. Flourishing, poised and resting may deform the local contour and rotate the leaf, but must preserve:

- canonical `stateHash`
- GDD, biological age and phenology stage
- organ IDs, attachment IDs and parent-node IDs
- biological length and baseline maximum width

A posture-specific deformed contour is presentation data, not new biological growth.

## Validation

Tests must assert:

1. finite paired contours with equal sample counts;
2. leaf widths differ across node positions;
3. unfolding changes maximum width continuously;
4. posture changes contour samples while retaining the same biological state;
5. deterministic replay for the same seed, age/GDD and posture;
6. no jumps during dense GDD scrubbing.

## Known limitation

The current line-art demonstration must be updated to consume `geometry.leftContour`, `geometry.rightContour` and `geometry.centerline`. Until that renderer integration is complete, the richer contour data is present in rig exports but may not be visible in the old line-art preview. This contract does not claim that the final watercolor artwork or organ cutouts are complete.
