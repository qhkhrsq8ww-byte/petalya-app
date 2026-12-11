import test from "node:test"
import assert from "node:assert/strict"
import { evaluateCanonicalPlant } from "../src/botanical/core/canonical-state.ts"
import { NEUTRAL_PLANT_ENVIRONMENT } from "../src/botanical/core/environment.ts"
import { evaluatePlantRigPose } from "../src/botanical/core/rig-pose.ts"

const input = { seed: "rig-contract-seed", ageDays: 80, environment: NEUTRAL_PLANT_ENVIRONMENT }

test("rig pose exports stable IDs, shared stem attachments and canvas coordinates", () => {
  const state = evaluateCanonicalPlant(input)
  const pose = evaluatePlantRigPose(state)
  const ids = pose.organs.map((organ) => organ.organId)
  assert.equal(new Set(ids).size, ids.length)
  const anchorIds = new Set(pose.anchors.map((anchor) => anchor.anchorId))
  assert.ok(pose.organs.every((organ) => anchorIds.has(organ.attachmentId)), "every organ must reference an explicit engine anchor")
  assert.equal(pose.organs.filter((organ) => organ.organType === "stem-segment").length, 12)
  assert.equal(pose.organs.filter((organ) => organ.organType === "leaf").length, 12)
  assert.equal(pose.organs.filter((organ) => organ.organType === "disc-floret").length, 420)
  assert.equal(pose.referenceProfileId, state.referenceProfileId)
  assert.deepEqual(pose.keyframe, state.keyframe)
  const flowerHead = pose.organs.find((organ) => organ.organId === "flower.head")
  assert.ok(Number.isFinite(flowerHead.channels.colorHue))
  assert.ok(flowerHead.channels.colorSaturation >= 0 && flowerHead.channels.colorSaturation <= 1)
  const taproot = pose.organs.find((organ) => organ.organId === "root.tap")
  assert.ok(Math.abs(taproot.rotation + Math.PI / 2) < 1e-12, "taproot must grow downward from the crown")
  assert.ok(pose.organs.every((organ) => Number.isFinite(organ.canvasPosition.x) && Number.isFinite(organ.canvasPosition.y)))
  assert.ok(pose.anchors.every((anchor) => Number.isFinite(anchor.canvasPosition.x) && Number.isFinite(anchor.canvasPosition.y)))
  const firstStem = pose.organs.find((organ) => organ.organId === "stem.segment.00")
  assert.equal(firstStem.attachmentId, "plant.base")
  assert.deepEqual(firstStem.position, firstStem.attachment)
  assert.equal(firstStem.endAnchorId, "stem.node.01")
  assert.deepEqual(firstStem.endPosition, pose.anchors.find((anchor) => anchor.anchorId === firstStem.endAnchorId).position)
  const secondStem = pose.organs.find((organ) => organ.organId === "stem.segment.01")
  assert.deepEqual(secondStem.attachment, firstStem.endPosition)
  const leaf = pose.organs.find((organ) => organ.organId === "leaf.00")
  assert.equal(leaf.attachmentId, "leaf.00.attachment")
  assert.ok(leaf.geometry.leftContour.length >= 9, "leaf exports a sampled contour")
  assert.equal(leaf.geometry.leftContour.length, leaf.geometry.rightContour.length)
  assert.ok(leaf.geometry.maximumWidth > 0)
  assert.ok(leaf.geometry.leftContour.every((point) => Number.isFinite(point.x) && Number.isFinite(point.y)))
  assert.equal(leaf.parentNodeId, "stem.node.01")
  const leafAnchor = pose.anchors.find((anchor) => anchor.anchorId === leaf.attachmentId)
  assert.deepEqual(leafAnchor.position, leaf.attachment)
  assert.deepEqual(leafAnchor.canvasPosition, leaf.canvasPosition)
  assert.ok(Math.abs(leaf.canvasPosition.x - (512 + leaf.position.x * 420)) < 1e-9)
  assert.ok(Math.abs(leaf.canvasPosition.y - (900 - leaf.position.y * 420)) < 1e-9)
})

test("three postures can be evaluated at the same age without changing biological progress", () => {
  const state = evaluateCanonicalPlant(input)
  const flourishing = evaluatePlantRigPose(state, "flourishing")
  const poised = evaluatePlantRigPose(state, "poised")
  const resting = evaluatePlantRigPose(state, "resting")
  for (const pose of [flourishing, poised, resting]) {
    assert.equal(pose.ageDays, state.growth.ageDays)
    assert.equal(pose.biologicalAgeDays, state.growth.biologicalAgeDays)
    assert.equal(pose.thermalTimeGdd, state.growth.thermalTimeGdd)
    assert.equal(pose.phenologyStage, state.growth.stage)
    assert.deepEqual(pose.organs.map((organ) => organ.organId), poised.organs.map((organ) => organ.organId))
  }
  assert.equal(flourishing.stateHash, poised.stateHash)
  assert.equal(resting.stateHash, poised.stateHash)
  assert.notEqual(flourishing.poseHash, poised.poseHash)
  assert.notEqual(resting.poseHash, poised.poseHash)

  const stemTop = (pose) => pose.anchors.find((anchor) => anchor.anchorId === "stem.node.12").canvasPosition
  assert.ok(Math.abs(stemTop(flourishing).x - stemTop(resting).x) >= 45,
    "flourishing and resting must produce a clearly visible whole-stem bend")
  const flourishingLeaf = flourishing.organs.find((organ) => organ.organId === "leaf.00")
  const restingLeaf = resting.organs.find((organ) => organ.organId === "leaf.00")
  assert.ok(restingLeaf.channels.droop - flourishingLeaf.channels.droop >= 0.25,
    "leaf droop must differ enough to read at normal display size")
  const contourSpan = (leaf) => Math.max(...leaf.geometry.leftContour.map((point) => point.y)) -
    Math.min(...leaf.geometry.rightContour.map((point) => point.y))
  assert.ok(contourSpan(restingLeaf) < contourSpan(flourishingLeaf),
    "resting posture should visibly relax leaf contour width")
  assert.ok(Math.abs(restingLeaf.rotation - flourishingLeaf.rotation) >= 0.2,
    "leaf orientation must visibly change between postures")
})

test("same seed, GDD and posture replay the exact same rig pose", () => {
  const state = evaluateCanonicalPlant(input)
  const first = evaluatePlantRigPose(state, "resting")
  const second = evaluatePlantRigPose(evaluateCanonicalPlant(input), "resting")
  assert.deepEqual(first, second)
  assert.equal(first.poseHash, second.poseHash)
})

test("rig pose remains finite and stable at botanical checkpoints and fractional GDD samples", () => {
  const samples = [0, 103, 206, 276, 347, 417, 487, 557, 627, 697, 767, 837, 908, 978, 1048, 1118, 1188, 1258, 1328, 1398, 1469, 1539, 1609, 1679, 1749, 1819, 1889, 1960, 2030, 2100, 2170, 2240, 2310]
  for (const thermalTimeGdd of samples) {
    const state = evaluateCanonicalPlant({ seed: "gdd-sweep", ageDays: 0, thermalTimeGdd, environment: NEUTRAL_PLANT_ENVIRONMENT })
    const pose = evaluatePlantRigPose(state, "poised")
    for (const organ of pose.organs) {
      assert.ok([organ.position.x, organ.position.y, organ.position.z, organ.rotation, organ.scale.x, organ.scale.y, organ.opacity, organ.depth].every(Number.isFinite), `non-finite ${organ.organId} at GDD ${thermalTimeGdd}`)
      assert.ok(organ.opacity >= 0 && organ.opacity <= 1)
    }
  }
  const before = evaluatePlantRigPose(evaluateCanonicalPlant({ seed: "gdd-sweep", ageDays: 0, thermalTimeGdd: 1468, environment: NEUTRAL_PLANT_ENVIRONMENT }))
  const after = evaluatePlantRigPose(evaluateCanonicalPlant({ seed: "gdd-sweep", ageDays: 0, thermalTimeGdd: 1469, environment: NEUTRAL_PLANT_ENVIRONMENT }))
  const leafBefore = before.organs.find((organ) => organ.organId === "leaf.03")
  const leafAfter = after.organs.find((organ) => organ.organId === "leaf.03")
  assert.ok(Math.abs(leafAfter.position.x - leafBefore.position.x) < 0.02)
  assert.ok(Math.abs(leafAfter.position.y - leafBefore.position.y) < 0.02)
})

test("occlusion order is deterministic and every declared organ appears exactly once", () => {
  const pose = evaluatePlantRigPose(evaluateCanonicalPlant(input))
  assert.deepEqual(pose.occlusionOrder, pose.organs.map((organ) => organ.organId))
  assert.equal(new Set(pose.occlusionOrder).size, pose.occlusionOrder.length)
})

test("leaf geometry varies by node and unfolds continuously with biological age", () => {
  const at = (ageDays) => evaluatePlantRigPose(evaluateCanonicalPlant({
    seed: "leaf-geometry-sweep", ageDays, environment: NEUTRAL_PLANT_ENVIRONMENT,
  }), "poised")
  const young = at(30)
  const mature = at(80)
  const youngLeaf = young.organs.find((organ) => organ.organId === "leaf.04")
  const matureLeaf = mature.organs.find((organ) => organ.organId === "leaf.04")
  assert.ok(matureLeaf.geometry.maximumWidth > youngLeaf.geometry.maximumWidth)
  const widths = mature.organs.filter((organ) => organ.organType === "leaf").map((organ) => organ.geometry.maximumWidth)
  assert.ok(new Set(widths.map((width) => width.toFixed(4))).size >= 4, "leaf widths must differ by node")
  for (let age = 20; age <= 90; age += 1) {
    const pose = at(age)
    for (const leaf of pose.organs.filter((organ) => organ.organType === "leaf")) {
      assert.ok(leaf.geometry.leftContour.length === leaf.geometry.rightContour.length)
      assert.ok(leaf.geometry.maximumWidth >= 0)
    }
  }
})
