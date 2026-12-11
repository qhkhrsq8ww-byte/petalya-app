import test from "node:test"
import assert from "node:assert/strict"
import { evaluateCanonicalPlant } from "../src/botanical/core/canonical-state.ts"
import { evaluatePlantRigPose } from "../src/botanical/core/rig-pose.ts"

const SEED = "petalya-rig-contract-v1"
const CHECKPOINTS = [0, 206, 347, 487, 1048, 1188, 1328, 1469, 1609, 1749, 1889, 2030, 2170, 2310]

function poseAt(gdd, posture = "poised") {
  const state = evaluateCanonicalPlant({ seed: SEED, ageDays: 0, thermalTimeGdd: gdd })
  return { state, pose: evaluatePlantRigPose(state, posture) }
}

function close(a, b, epsilon = 1e-9) {
  assert.ok(Math.abs(a - b) <= epsilon, `expected ${a} to equal ${b}`)
}

test("rig pose is deterministic for the same seed, GDD and posture", () => {
  for (const gdd of CHECKPOINTS) {
    const first = poseAt(gdd, "poised").pose
    const second = poseAt(gdd, "poised").pose
    assert.equal(first.poseHash, second.poseHash)
    assert.deepEqual(first.organs, second.organs)
  }
})

test("every leaf attachment resolves to an explicit anchor and its botanical parent node", () => {
  for (const gdd of CHECKPOINTS) {
    const { pose } = poseAt(gdd)
    const anchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.position]))
    const leaves = pose.organs.filter((organ) => organ.organType === "leaf")
    assert.equal(leaves.length, 12)
    for (const leaf of leaves) {
      assert.ok(anchors.has(leaf.attachmentId), `missing attachment anchor for ${leaf.organId} at GDD ${gdd}`)
      assert.ok(anchors.has(leaf.parentNodeId), `missing botanical parent for ${leaf.organId} at GDD ${gdd}`)
      const anchor = anchors.get(leaf.attachmentId)
      close(leaf.position.x, anchor.x)
      close(leaf.position.y, anchor.y)
      close(leaf.position.z, anchor.z)
    }
  }
})

test("each stem segment joins the previous node to its declared end node", () => {
  for (const gdd of CHECKPOINTS) {
    const { pose } = poseAt(gdd)
    const anchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.position]))
    const segments = pose.organs.filter((organ) => organ.organType === "stem-segment")
    assert.equal(segments.length, 12)
    for (const segment of segments) {
      assert.ok(anchors.has(segment.attachmentId), `missing start anchor: ${segment.organId}`)
      assert.ok(segment.endAnchorId && anchors.has(segment.endAnchorId), `missing end anchor: ${segment.organId}`)
      const start = anchors.get(segment.attachmentId)
      const end = anchors.get(segment.endAnchorId)
      close(segment.position.x, start.x)
      close(segment.position.y, start.y)
      close(segment.endPosition.x, end.x)
      close(segment.endPosition.y, end.y)
      close(segment.canvasPosition.x, 512 + segment.position.x * 420)
      close(segment.canvasPosition.y, 900 - segment.position.y * 420)
    }
  }
})

test("posture changes presentation but never biological progress or organ identity", () => {
  for (const gdd of CHECKPOINTS) {
    const { state, pose: poised } = poseAt(gdd, "poised")
    const flourishing = evaluatePlantRigPose(state, "flourishing")
    const resting = evaluatePlantRigPose(state, "resting")
    const ids = (pose) => pose.organs.map((organ) => organ.organId).sort()
    assert.deepEqual(ids(flourishing), ids(poised))
    assert.deepEqual(ids(resting), ids(poised))
    for (const pose of [flourishing, poised, resting]) {
      assert.equal(pose.thermalTimeGdd, state.growth.thermalTimeGdd)
      assert.equal(pose.phenologyStage, state.growth.stage)
      assert.equal(pose.stateHash, state.stateHash)
    }
  }
})

test("all exported coordinates, transforms and opacities are finite and bounded", () => {
  for (const gdd of CHECKPOINTS) {
    for (const posture of ["flourishing", "poised", "resting"]) {
      const { pose } = poseAt(gdd, posture)
      for (const anchor of pose.anchors) {
        for (const value of Object.values(anchor.position)) assert.ok(Number.isFinite(value))
        for (const value of Object.values(anchor.canvasPosition)) assert.ok(Number.isFinite(value))
      }
      for (const organ of pose.organs) {
        for (const value of Object.values(organ.position)) assert.ok(Number.isFinite(value))
        for (const value of Object.values(organ.scale)) assert.ok(Number.isFinite(value))
        assert.ok(Number.isFinite(organ.rotation))
        assert.ok(Number.isFinite(organ.depth))
        assert.ok(organ.opacity >= 0 && organ.opacity <= 1)
      }
    }
  }
})

test("requested posture is absolute and not relative to the environment-derived source posture", () => {
  const neutral = evaluateCanonicalPlant({
    seed: SEED,
    ageDays: 0,
    thermalTimeGdd: 1048,
    environment: { light: 0.5, water: 0.5, temperature: 0.5 },
  })
  const highRhythm = evaluateCanonicalPlant({
    seed: SEED,
    ageDays: 0,
    thermalTimeGdd: 1048,
    environment: { light: 1, water: 1, temperature: 1 },
  })
  assert.notEqual(neutral.growth.posture, highRhythm.growth.posture)
  const neutralPoised = evaluatePlantRigPose(neutral, "poised")
  const highRhythmPoised = evaluatePlantRigPose(highRhythm, "poised")
  const nodePoints = (pose) => pose.anchors
    .filter((anchor) => anchor.anchorId.startsWith("stem.node."))
    .map((anchor) => [anchor.position.x, anchor.position.y])
  assert.deepEqual(nodePoints(neutralPoised), nodePoints(highRhythmPoised))
})

test("three requested postures produce distinct stem poses while retaining the same biological state", () => {
  const state = evaluateCanonicalPlant({ seed: SEED, ageDays: 0, thermalTimeGdd: 1469 })
  const poses = ["flourishing", "poised", "resting"].map((posture) => evaluatePlantRigPose(state, posture))
  const stemNodeCoordinates = (pose) => pose.anchors
    .filter((anchor) => anchor.anchorId.startsWith("stem.node."))
    .map((anchor) => [anchor.position.x, anchor.position.y])
  assert.notDeepEqual(stemNodeCoordinates(poses[0]), stemNodeCoordinates(poses[1]))
  assert.notDeepEqual(stemNodeCoordinates(poses[1]), stemNodeCoordinates(poses[2]))
  for (const pose of poses) {
    assert.equal(pose.thermalTimeGdd, state.growth.thermalTimeGdd)
    assert.equal(pose.phenologyStage, state.growth.stage)
  }
})

test("cotyledons and lateral roots have individual attachment anchors", () => {
  const { pose } = poseAt(487, "poised")
  const anchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.position]))
  const cotyledons = pose.organs.filter((organ) => organ.organType === "cotyledon")
  assert.equal(cotyledons.length, 2)
  assert.notEqual(cotyledons[0].attachmentId, cotyledons[1].attachmentId)
  for (const organ of cotyledons) assert.ok(anchors.has(organ.attachmentId))

  const laterals = pose.organs.filter((organ) => organ.organId.startsWith("root.lateral."))
  assert.ok(laterals.length > 1)
  const lateralStarts = laterals.map((organ) => {
    assert.equal(organ.parentNodeId, "root.tap")
    assert.ok(anchors.has(organ.attachmentId))
    return anchors.get(organ.attachmentId)
  })
  assert.ok(new Set(lateralStarts.map((point) => point.y)).size > 1)
})

test("organ IDs are unique and occlusion order covers every exported organ exactly once", () => {
  for (const gdd of CHECKPOINTS) {
    const { pose } = poseAt(gdd, "poised")
    const ids = pose.organs.map((organ) => organ.organId)
    assert.equal(new Set(ids).size, ids.length)
    assert.equal(pose.occlusionOrder.length, ids.length)
    assert.deepEqual([...pose.occlusionOrder].sort(), [...ids].sort())
  }
})
