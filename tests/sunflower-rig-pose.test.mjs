import test from "node:test"
import assert from "node:assert/strict"
import { evaluateCanonicalPlant } from "../src/botanical/core/canonical-state.ts"
import { evaluatePlantRigPose } from "../src/botanical/core/rig-pose.ts"
import { validateArtAssetManifest } from "../src/botanical/core/art-manifest.ts"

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

test("three requested postures are visibly distinct while retaining the same biological state", () => {
  for (const gdd of [1048, 1469, 2170]) {
    const state = evaluateCanonicalPlant({ seed: SEED, ageDays: 0, thermalTimeGdd: gdd })
    const poses = ["flourishing", "poised", "resting"].map((posture) => evaluatePlantRigPose(state, posture))
    const stemNodes = (pose) => new Map(pose.anchors
      .filter((anchor) => anchor.anchorId.startsWith("stem.node."))
      .map((anchor) => [anchor.anchorId, anchor.canvasPosition]))
    const flourishing = stemNodes(poses[0])
    const resting = stemNodes(poses[2])
    const maxDisplacementPx = Math.max(...[...flourishing.keys()].map((id) => {
      const a = flourishing.get(id)
      const b = resting.get(id)
      return Math.hypot(a.x - b.x, a.y - b.y)
    }))
    assert.ok(maxDisplacementPx >= 20, `expected a perceptible posture silhouette change at GDD ${gdd}, got ${maxDisplacementPx.toFixed(2)}px`)
    const leafDroopMean = (pose) => {
      const leaves = pose.organs.filter((organ) => organ.organType === "leaf")
      return leaves.reduce((sum, leaf) => sum + leaf.channels.droop, 0) / leaves.length
    }
    assert.ok(leafDroopMean(resting) - leafDroopMean(flourishing) >= 0.12,
      `expected posture to alter leaf presentation at GDD ${gdd}`)
    for (const pose of poses) {
      assert.equal(pose.thermalTimeGdd, state.growth.thermalTimeGdd)
      assert.equal(pose.phenologyStage, state.growth.stage)
      assert.equal(pose.stateHash, state.stateHash)
    }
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

test("Figmake manifest validator accepts a correctly registered cutout", () => {
  const { pose } = poseAt(487, "poised")
  const leaf = pose.organs.find((organ) => organ.organId === "leaf.00")
  const manifest = {
    manifestSchemaVersion: 1,
    speciesId: "helianthus-annuus",
    sourceArtworkId: "sunflower-v8-poised-master",
    canvas: { width: 1024, height: 1024 },
    stageCheckpoint: "V8",
    posture: "poised",
    assets: [{
      assetId: "sunflower.V8.poised.leaf.00",
      organIds: ["leaf.00"],
      fileName: "leaf.00.png",
      sourceBounds: { x: 100, y: 100, width: 240, height: 180 },
      cropOrigin: { x: 100, y: 100 },
      pivot: { x: 18, y: 90, space: "asset-local-pixels" },
      attachmentId: leaf.attachmentId,
      parentNodeId: leaf.parentNodeId,
      depth: leaf.depth,
      occlusionGroup: leaf.occlusionGroup,
      reviewStatus: "needs-review",
    }],
  }
  assert.deepEqual(validateArtAssetManifest(manifest, pose), [])
})

test("Figmake manifest validator catches missing anchors, crop offsets and invalid pivots", () => {
  const { pose } = poseAt(487, "poised")
  const leaf = pose.organs.find((organ) => organ.organId === "leaf.00")
  const manifest = {
    manifestSchemaVersion: 1,
    speciesId: "helianthus-annuus",
    sourceArtworkId: "sunflower-v8-poised-master",
    canvas: { width: 1024, height: 1024 },
    stageCheckpoint: "V8",
    posture: "poised",
    assets: [{
      assetId: "sunflower.V8.poised.leaf.00",
      organIds: ["leaf.00"],
      fileName: "leaf.00.png",
      sourceBounds: { x: 100, y: 100, width: 240, height: 180 },
      cropOrigin: { x: 99, y: 100 },
      pivot: { x: 300, y: -1, space: "asset-local-pixels" },
      attachmentId: "leaf.missing.attachment",
      parentNodeId: leaf.parentNodeId,
      depth: leaf.depth,
      occlusionGroup: leaf.occlusionGroup,
      reviewStatus: "needs-review",
    }],
  }
  const codes = validateArtAssetManifest(manifest, pose).map((item) => item.code)
  assert.ok(codes.includes("UNKNOWN_ATTACHMENT"))
  assert.ok(codes.includes("CROP_ORIGIN_MISMATCH"))
  assert.ok(codes.includes("INVALID_PIVOT"))
})

test("strict Figmake manifest validation reports every unmapped rig organ", () => {
  const { pose } = poseAt(487, "poised")
  const leaf = pose.organs.find((organ) => organ.organId === "leaf.00")
  const manifest = {
    manifestSchemaVersion: 1,
    speciesId: "helianthus-annuus",
    sourceArtworkId: "sunflower-v8-poised-master",
    canvas: { width: 1024, height: 1024 },
    stageCheckpoint: "V8",
    posture: "poised",
    assets: [{
      assetId: "sunflower.V8.poised.leaf.00",
      organIds: ["leaf.00"],
      fileName: "leaf.00.png",
      sourceBounds: { x: 100, y: 100, width: 240, height: 180 },
      cropOrigin: { x: 100, y: 100 },
      pivot: { x: 18, y: 90, space: "asset-local-pixels" },
      attachmentId: leaf.attachmentId,
      parentNodeId: leaf.parentNodeId,
      depth: leaf.depth,
      occlusionGroup: leaf.occlusionGroup,
      reviewStatus: "needs-review",
    }],
  }
  const issues = validateArtAssetManifest(manifest, pose, { requireCompleteCoverage: true })
  assert.ok(issues.some((item) => item.code === "MISSING_ORGAN_ASSET"))
  assert.ok(issues.some((item) => item.message.includes("flower.head")))
})

test("rig coordinates remain continuous during dense GDD scrubbing", () => {
  const postures = ["flourishing", "poised", "resting"]
  const maxAllowedCanvasStep = 2
  for (const posture of postures) {
    let previous = null
    for (let gdd = 0; gdd <= 2310; gdd += 1) {
      const { pose } = poseAt(gdd, posture)
      const currentAnchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.canvasPosition]))
      if (previous) {
        for (const [anchorId, current] of currentAnchors) {
          const prior = previous.get(anchorId)
          if (!prior) continue
          const step = Math.hypot(current.x - prior.x, current.y - prior.y)
          assert.ok(step <= maxAllowedCanvasStep, `${posture} anchor ${anchorId} jumped ${step.toFixed(3)}px near GDD ${gdd}`)
        }
      }
      previous = currentAnchors
    }
  }
})

test("all leaves remain on their declared internode span and use stable botanical parent nodes", () => {
  for (const gdd of CHECKPOINTS) {
    const { pose } = poseAt(gdd, "poised")
    const anchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.position]))
    for (const leaf of pose.organs.filter((organ) => organ.organType === "leaf")) {
      const parent = anchors.get(leaf.parentNodeId)
      assert.ok(parent, `missing parent node for ${leaf.organId}`)
      const attachment = anchors.get(leaf.attachmentId)
      assert.ok(attachment, `missing attachment for ${leaf.organId}`)
      assert.ok(attachment.y <= parent.y + 1e-9, `${leaf.organId} should attach below its parent node collar`)
      assert.ok(attachment.y >= 0, `${leaf.organId} attachment must remain above the plant base`)
      assert.ok(leaf.channels.phyllotaxisAngle >= 0 || Number.isFinite(leaf.channels.phyllotaxisAngle))
    }
  }
})

test("stem node anchors are strictly ordered and every internode has positive or dormant-zero length", () => {
  for (const gdd of CHECKPOINTS) {
    const { pose } = poseAt(gdd, "poised")
    const nodes = pose.anchors
      .filter((anchor) => anchor.anchorId.startsWith("stem.node."))
      .sort((a, b) => a.anchorId.localeCompare(b.anchorId))
    assert.equal(nodes.length, 12)
    for (let index = 1; index < nodes.length; index += 1) {
      assert.ok(nodes[index].position.y >= nodes[index - 1].position.y - 1e-9)
    }
    for (const segment of pose.organs.filter((organ) => organ.organType === "stem-segment")) {
      assert.ok(segment.scale.y >= 0)
    }
  }
})
