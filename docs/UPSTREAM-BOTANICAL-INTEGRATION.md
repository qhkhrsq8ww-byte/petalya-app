# Upstream botanical engine integration

This integration uses upstream implementations where they provide a directly usable capability. It does not vendor or rewrite the scientific engines into the browser bundle.

## Integrated first: PyHelios / Helios leaf optics

- Upstream: https://github.com/PlantSimulationLab/PyHelios and https://github.com/PlantSimulationLab/Helios
- Package: `pyhelios3d`
- License: Helios core is LGPL-2.1-or-later; verify individual bundled third-party licenses before redistribution.
- Adapter: `scripts/botanical/export_helios_sunflower_reference.py`
- CI output: `artifacts/helios/sunflower-leaf-optics.json`
- Directly reused capability: Helios' built-in sunflower leaf optical properties and spectral calculation, plus the actual PlantArchitecture model catalog.
- The exported spectrum is a reference for leaf material calibration. It is not a substitute for measured visual color, nor does it claim that Helios includes a sunflower architecture model.

The adapter deliberately reports whether a sunflower architecture model is actually present instead of assuming it exists. If absent, the existing Petalya sunflower organ topology remains the application model while Helios supplies the optical reference.

## Not bundled into the app runtime

- CPlantBox is GPL-3.0-or-later. Do not link or copy it into Petalya's distributed application without an explicit product licensing decision. Its root-system output may be consumed as an independently generated data artifact only after the artifact's provenance and applicable terms are reviewed.
- L-Py is CeCILL-2.1. It is not added as a runtime dependency.
- PlantGL is a native Python/C++ visualization toolkit, not a Three.js renderer. It is not placed in the browser bundle.

## Runtime boundary

Petalya remains a deterministic TypeScript evaluator plus React Three Fiber renderer. PyHelios runs in CI/research tooling to provide upstream scientific reference data. No Python, native binary, GPU runtime, or network call is introduced into the Garden client.

## Reproducibility

The CI job installs the upstream wheel and regenerates the JSON artifact on every Growth Lab validation. The artifact is uploaded with the browser renders so changes in upstream outputs are visible and auditable.
