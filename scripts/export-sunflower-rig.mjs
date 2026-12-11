#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { evaluateCanonicalPlant } from "../src/botanical/core/canonical-state.ts"
import { evaluatePlantRigPose } from "../src/botanical/core/rig-pose.ts"

const outputPath = resolve(process.argv[2] ?? "artifacts/sunflower-rig/rig-poses-v1.json")
const seed = process.argv[3] ?? "petalya-figmake-reference-v1"
const postureStates = ["flourishing", "poised", "resting"]
const botanicalCheckpoints = [
  { id: "VE", gdd: 206 },
  { id: "V4", gdd: 347 },
  { id: "V8", gdd: 487 },
  { id: "V12-reference", gdd: 627 },
  { id: "R1", gdd: 1048 },
  { id: "R2", gdd: 1188 },
  { id: "R3", gdd: 1328 },
  { id: "R4", gdd: 1469 },
  { id: "R5.1", gdd: 1609 },
  { id: "R5.5", gdd: 1749 },
  { id: "R6", gdd: 1889 },
  { id: "R7", gdd: 2030 },
  { id: "R8", gdd: 2170 },
  { id: "R9", gdd: 2310 },
]
const samples = [
  { id: "S00-emergence-start", gdd: 0 },
  ...botanicalCheckpoints,
  ...[
    ["V4-V8-mid", 417],
    ["V8-R1-mid", 767],
    ["R4-R5.1-mid", 1539],
  ].map(([id, gdd]) => ({ id, gdd })),
].sort((a, b) => a.gdd - b.gdd)

const poses = []
for (const sample of samples) {
  const canonical = evaluateCanonicalPlant({ seed, ageDays: 0, thermalTimeGdd: sample.gdd })
  for (const posture of postureStates) {
    const pose = evaluatePlantRigPose(canonical, posture)
    poses.push({ sampleId: sample.id, gdd: sample.gdd, posture, pose })
  }
}

const bundle = {
  bundleSchemaVersion: 1,
  speciesId: "helianthus-annuus",
  seed,
  generatedBy: "scripts/export-sunflower-rig.mjs",
  coordinateContract: {
    space: "plant-local-y-up",
    canvas: { width: 1024, height: 1024, origin: { x: 512, y: 900 }, pixelsPerUnit: 420, imageYAxis: "down" },
    angleUnit: "radians",
    depthOrder: "ascending; larger depth is closer to viewer",
  },
  provenance: {
    profileId: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1",
    note: "Regional North Dakota reference GDD profile, base 44F / 6.7C; not universal cultivar or climate thresholds.",
  },
  samples,
  postureStates,
  poseCount: poses.length,
  poses,
}

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, JSON.stringify(bundle, null, 2) + "\n", "utf8")
process.stdout.write(`Exported ${poses.length} poses across ${samples.length} GDD samples to ${outputPath}\n`)
