#!/usr/bin/env node
import { readFile } from "node:fs/promises"

const file = process.argv[2] ?? "artifacts/sunflower-rig/rig-poses-v1.json"
const bundle = JSON.parse(await readFile(file, "utf8"))
const errors = []
const fail = (message) => errors.push(message)
const finiteTree = (value, path) => {
  if (typeof value === "number" && !Number.isFinite(value)) fail(`${path} is not finite`)
  else if (Array.isArray(value)) value.forEach((item, index) => finiteTree(item, `${path}[${index}]`))
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) finiteTree(child, `${path}.${key}`)
  }
}

if (bundle.bundleSchemaVersion !== 1) fail("Unsupported bundle schema version")
if (bundle.speciesId !== "helianthus-annuus") fail("Unexpected speciesId")
if (!Array.isArray(bundle.samples) || !Array.isArray(bundle.poses)) fail("Missing samples or poses array")
const expectedPostures = ["flourishing", "poised", "resting"]
if (JSON.stringify(bundle.postureStates) !== JSON.stringify(expectedPostures)) fail("Posture states must be the canonical three-state set")
if (bundle.poseCount !== bundle.poses.length) fail("poseCount does not match poses.length")
if (bundle.poses.length !== bundle.samples.length * expectedPostures.length) fail("Pose matrix is incomplete")

const sampleById = new Map(bundle.samples.map((sample) => [sample.id, sample]))
const groups = new Map()
for (const entry of bundle.poses) {
  const label = `${entry.sampleId}/${entry.posture}`
  const sample = sampleById.get(entry.sampleId)
  if (!sample || sample.gdd !== entry.gdd) fail(`${label}: sample/GDD mismatch`)
  if (!expectedPostures.includes(entry.posture)) fail(`${label}: unknown posture`)
  const pose = entry.pose
  if (!pose || pose.schemaVersion !== 1) { fail(`${label}: missing pose schema`); continue }
  if (pose.posture !== entry.posture || pose.thermalTimeGdd !== entry.gdd) fail(`${label}: pose metadata mismatch`)
  if (pose.coordinateSpace !== "plant-local-y-up") fail(`${label}: coordinate space mismatch`)
  if (!Array.isArray(pose.organs) || !Array.isArray(pose.anchors) || !Array.isArray(pose.occlusionOrder)) {
    fail(`${label}: missing organs, anchors or occlusionOrder`)
    continue
  }

  finiteTree(pose, label)
  const anchorIds = pose.anchors.map((anchor) => anchor.anchorId)
  const organIds = pose.organs.map((organ) => organ.organId)
  if (new Set(anchorIds).size !== anchorIds.length) fail(`${label}: duplicate anchor IDs`)
  if (new Set(organIds).size !== organIds.length) fail(`${label}: duplicate organ IDs`)
  const anchorSet = new Set(anchorIds)
  const organSet = new Set(organIds)
  for (const organ of pose.organs) {
    if (!anchorSet.has(organ.attachmentId)) fail(`${label}: ${organ.organId} has unresolved attachment ${organ.attachmentId}`)
    if (organ.endAnchorId && !anchorSet.has(organ.endAnchorId)) fail(`${label}: ${organ.organId} has unresolved end anchor`)
    if (organ.parentNodeId && !anchorSet.has(organ.parentNodeId) && !organSet.has(organ.parentNodeId)) {
      fail(`${label}: ${organ.organId} has unresolved parent ${organ.parentNodeId}`)
    }
  }
  if (pose.occlusionOrder.length !== organIds.length || new Set(pose.occlusionOrder).size !== organIds.length ||
      pose.occlusionOrder.some((id) => !organSet.has(id))) fail(`${label}: occlusionOrder is not an exact organ permutation`)

  const key = entry.sampleId
  const group = groups.get(key) ?? {}
  group[entry.posture] = pose
  groups.set(key, group)
}

for (const sample of bundle.samples) {
  const group = groups.get(sample.id)
  if (!group || expectedPostures.some((posture) => !group[posture])) {
    fail(`${sample.id}: missing one or more posture poses`)
    continue
  }
  const [flourishing, poised, resting] = expectedPostures.map((posture) => group[posture])
  const ids = (pose) => [...pose.organs.map((organ) => organ.organId)].sort()
  if (JSON.stringify(ids(flourishing)) !== JSON.stringify(ids(poised)) ||
      JSON.stringify(ids(poised)) !== JSON.stringify(ids(resting))) fail(`${sample.id}: organ identity changes across postures`)
  if (flourishing.stateHash !== poised.stateHash || poised.stateHash !== resting.stateHash) {
    fail(`${sample.id}: biological stateHash changes across presentation postures`)
  }
  if (new Set([flourishing.poseHash, poised.poseHash, resting.poseHash]).size !== 3) {
    fail(`${sample.id}: posture poseHash values are not distinct`)
  }
}

if (errors.length) {
  process.stderr.write(`Sunflower rig validation failed ( ${errors.length} issue(s) ):\\n${errors.map((item) => `- ${item}`).join("\\n")}\\n`)
  process.exitCode = 1
} else {
  process.stdout.write(`Validated ${bundle.poses.length} poses / ${bundle.samples.length} samples / 3 postures; all IDs, references, finite transforms, occlusion orders and posture invariants pass.\\n`)
}
