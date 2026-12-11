# Sunflower Asset Validation — 2026-12-11

**Branch:** `docs/petalya-botanical-engine-v1.1`  
**Pull request:** [#20 — Draft Growth Lab prototype](https://github.com/qhkhrsq8ww-byte/petalya-app/pull/20)  
**Validation run:** [Growth Lab CI #268](https://github.com/qhkhrsq8ww-byte/petalya-app/actions/runs/48518787551)  
**Run result:** success (2026-12-10 09:56 UTC)

## Downloaded and inspected source assets

The CI job downloaded both original GLBs, inspected their GLB 2.0 structure, and uploaded the unmodified binaries plus inspection reports as the Actions artifact `growth-lab-browser-renders-and-asset-audit`.

| ID | Asset | File size | SHA-256 | Inspection result | Decision |
|---|---|---:|---|---|---|
| SUN-001 | Tevy Sunflower v1 LOD0 | 1,102,516 B | `e820b5dd445f4e3a5dde404d0611ed212a0320eae26521f3ae3d6908d9f52d98` | GLB 2.0; 1,880 triangles; one node / one mesh; two primitives / two materials; embedded KTX2; custom `_WIND` vertex attribute; no animation clips; required meshopt, mesh quantization and KTX2 extensions | **Keep as lightweight visual/material/wind benchmark only.** It is a merged mesh and cannot drive organ-level growth. |
| SUN-003 | Grab3D Sunflower Crop Stages | 1,330,880 B | `22d15ffb1f695bde563a3e47941db25d7b65ca715ba7744a6059774170bd3ef1` | GLB 2.0; 18,439 triangles; five nodes, four independent stage meshes; 1K textures; each stage has its own PBR material set | **Keep as stage-transition and object-hierarchy benchmark only.** Four static meshes do not provide continuous growth or an organ rig. |

Both SHA-256 values were independently recalculated against the downloaded artifact files and match the inspection manifests. Both source download records declare CC0 1.0; preserve the included source/license evidence with the original binaries.

## CI validation

The same successful workflow run completed:
- frozen pnpm install;
- Helios upstream sunflower leaf-optics reference export;
- Tevy and Grab3D asset download and structural inspection;
- TypeScript typecheck;
- unit tests;
- production build;
- production route smoke test;
- Chromium screenshots for days 0, 12, 35, 60 and 80;
- Grab3D stage 1–4 comparison renders;
- rhythm-input comparison renders (neutral, low, high, low movement, low sleep and low heart-rate).

The run artifact is 13,009,133 bytes and contains both GLBs, license/source notes, inspection JSON, browser renders and Helios JSON. GitHub reports expiry on 2027-03-10. Do not rely on that artifact as permanent storage.

## Next technical decisions

1. Do not merge either asset into the live Garden or claim that either is the final sunflower model.
2. Use SUN-001 to validate GLBLoader extension support and a presentation-only wind adapter. The `_WIND` attribute is present, but its semantics and amplitude mapping still need a controlled shader/vertex inspection.
3. Use SUN-003 only to compare broad stage silhouettes and test visibility transitions; keep the actual growth evaluator organ-driven.
4. Continue seeking sunflower-specific leaf scans / leaf geometry and head/seed-disc structure data. Avoid downloading generic foliage packs until a specific engine gap is identified.
5. Preserve the current boundary: the 80-day lifecycle is a Growth Lab fixture; Garden's 35-day virtual / 85-day natural-reference baseline remains unchanged.

## Sources

- [Tevy Sunflower](https://tevy.dev/models/sunflower) — CC0 1.0 declared by source.
- [Grab3D Sunflower Crop Stages](https://grab3d.com/models/nature/sunflower-crop-stages/) — CC0 1.0 declared by source.
- [Growth Lab CI run #268](https://github.com/qhkhrsq8ww-byte/petalya-app/actions/runs/48518787551)
- [Draft PR #20](https://github.com/qhkhrsq8ww-byte/petalya-app/pull/20)
