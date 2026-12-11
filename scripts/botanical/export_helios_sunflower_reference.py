#!/usr/bin/env python3
"""Export reference sunflower leaf spectra and Helios plant-model catalog.

Requires the upstream PyHelios distribution (pyhelios3d). This is an adapter,
not a reimplementation of Helios' optical or plant-architecture models.
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def as_float_list(values: Any) -> list[float]:
    return [float(value) for value in values]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True, help="Destination JSON path")
    args = parser.parse_args()

    try:
        from pyhelios import Context, LeafOptics, PlantArchitecture
    except ImportError as error:
        raise SystemExit(
            "PyHelios is required. Install the upstream wheel with "
            "'python -m pip install pyhelios3d'."
        ) from error

    with Context() as context:
        with PlantArchitecture(context) as architecture:
            available_models = architecture.getAvailablePlantModels()

        with LeafOptics(context) as leaf_optics:
            properties = leaf_optics.getPropertiesFromLibrary("sunflower")
            wavelengths, reflectance, transmittance = leaf_optics.getLeafSpectra(properties)

    payload = {
        "source": {
            "project": "PlantSimulationLab/PyHelios",
            "package": "pyhelios3d",
            "species": "sunflower",
            "purpose": "reference leaf optical response; not a growth-rate model",
        },
        "plantArchitecture": {
            "availableModels": sorted(str(model) for model in available_models),
            "sunflowerArchitectureAvailable": any(
                "sunflower" in str(model).lower() for model in available_models
            ),
        },
        "leafOptics": {
            "librarySpecies": "sunflower",
            "wavelengthNanometers": as_float_list(wavelengths),
            "reflectance": as_float_list(reflectance),
            "transmittance": as_float_list(transmittance),
        },
    }

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(
        "Exported Helios sunflower leaf spectra "
        f"({len(payload['leafOptics']['wavelengthNanometers'])} wavelength samples); "
        f"sunflower plant architecture model available: "
        f"{payload['plantArchitecture']['sunflowerArchitectureAvailable']}"
    )


if __name__ == "__main__":
    main()
