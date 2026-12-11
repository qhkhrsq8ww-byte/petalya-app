#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { evaluateCanonicalPlant } from "../../src/botanical/core/canonical-state.ts"
import { NEUTRAL_PLANT_ENVIRONMENT } from "../../src/botanical/core/environment.ts"
import { evaluatePlantRigPose } from "../../src/botanical/core/rig-pose.ts"
import { gddToReferenceDay } from "../../src/botanical/core/growth.ts"

const checkpoints = [
  { id: "PLANTING", gdd: 0 }, { id: "VE", gdd: 206 }, { id: "V4", gdd: 347 }, { id: "V8", gdd: 487 },
  { id: "V12", gdd: 627 }, { id: "V16", gdd: 767 }, { id: "V20", gdd: 908 },
  { id: "R1", gdd: 1048 }, { id: "R2", gdd: 1188 }, { id: "R3", gdd: 1328 },
  { id: "R4", gdd: 1469 }, { id: "R5_1", gdd: 1609 }, { id: "R5_5", gdd: 1749 },
  { id: "R6", gdd: 1889 }, { id: "R7", gdd: 2030 }, { id: "R8", gdd: 2170 }, { id: "R9", gdd: 2310 },
]
const interpolated = checkpoints.slice(0, -1).map((checkpoint, index) => ({
  id: `${checkpoint.id}_to_${checkpoints[index + 1].id}_mid`,
  gdd: Math.round((checkpoint.gdd + checkpoints[index + 1].gdd) / 2),
}))
const allSamples = [...checkpoints.map(({ id, gdd }) => ({ id, gdd })), ...interpolated].sort((a, b) => a.gdd - b.gdd)
const postures = ["flourishing", "poised", "resting"]
const seed = process.argv[2] ?? "petalya-figmake-reference-v1"
const output = resolve(process.argv[3] ?? "artifacts/sunflower-rig-fixtures-v1.json")
const fixtures = allSamples.flatMap((checkpoint) => postures.map((posture) => {
  const state = evaluateCanonicalPlant({
    seed,
    ageDays: gddToReferenceDay(checkpoint.gdd),
    thermalTimeGdd: checkpoint.gdd,
    environment: NEUTRAL_PLANT_ENVIRONMENT,
  })
  return {
    checkpoint: checkpoint.id,
    gdd: checkpoint.gdd,
    posture,
    pose: evaluatePlantRigPose(state, posture),
  }
}))
const document = {
  schemaVersion: 1,
  speciesId: "helianthus-annuus",
  seed,
  referenceProfile: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1",
  referenceWarning: "North Dakota regional reference only; GDD base 44F / 6.7C. Not universal cultivar timing.",
  generatedAt: new Date().toISOString(),
  checkpoints,
  interpolatedSamples: interpolated,
  postures,
  fixtureCount: fixtures.length,
  fixtures,
}
await mkdir(dirname(output), { recursive: true })
await writeFile(output, JSON.stringify(document, null, 2) + "\n", "utf8")
process.stdout.write(`Wrote ${fixtures.length} rig fixtures to ${output}\n`)
