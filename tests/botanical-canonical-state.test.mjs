import test from "node:test"
import assert from "node:assert/strict"
import { evaluateCanonicalPlant } from "../src/botanical/core/canonical-state.ts"
import { NEUTRAL_PLANT_ENVIRONMENT } from "../src/botanical/core/environment.ts"

test("canonical plant snapshot is deterministic and identifies the natural regional reference profile", () => {
  const input = { seed: "cross-renderer-seed", ageDays: 58, environment: NEUTRAL_PLANT_ENVIRONMENT }
  const first = evaluateCanonicalPlant(input)
  const second = evaluateCanonicalPlant(input)
  assert.deepEqual(first, second)
  assert.equal(first.schemaVersion, 1)
  assert.equal(first.speciesId, "helianthus-annuus")
  assert.equal(first.referenceProfileId, "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1")
  assert.equal(first.phenologyStatus, "regional-reference-not-universal")
  assert.equal(first.stateHash, second.stateHash)
})

test("canonical snapshot contains stable organ IDs and renderer-neutral anchors", () => {
  const state = evaluateCanonicalPlant({ seed: "anchor-seed", ageDays: 62, environment: NEUTRAL_PLANT_ENVIRONMENT })
  assert.ok(state.organs.stem)
  assert.equal(state.visualRig.leaves.length, state.organs.leaves.length)
  assert.deepEqual(
    state.visualRig.leaves.map((leaf) => leaf.organId),
    state.organs.leaves.map((leaf) => leaf.id),
  )
  assert.deepEqual(
    state.visualRig.leaves.map((leaf) => leaf.anchor),
    state.visualRig.leaves.map((leaf) => ({
      x: leaf.anchor.x,
      y: leaf.anchor.y,
      z: leaf.anchor.z,
    })),
  )
  assert.equal(state.visualRig.stem?.segments.length, state.organs.stem?.internodes.length)
  assert.equal(state.visualRig.stem?.nodeAnchors.length, state.organs.stem?.nodeHeights.length)
  assert.ok(state.visualRig.flowerAnchor)
})

test("canonical state hash changes when biological input changes", () => {
  const base = evaluateCanonicalPlant({ seed: "same", ageDays: 58, environment: NEUTRAL_PLANT_ENVIRONMENT })
  const nextDay = evaluateCanonicalPlant({ seed: "same", ageDays: 59, environment: NEUTRAL_PLANT_ENVIRONMENT })
  const nextSeed = evaluateCanonicalPlant({ seed: "other", ageDays: 58, environment: NEUTRAL_PLANT_ENVIRONMENT })
  const nextEnvironment = evaluateCanonicalPlant({ seed: "same", ageDays: 58, environment: { light: 0.8, water: 0.5, temperature: 0.5 } })
  assert.notEqual(base.stateHash, nextDay.stateHash)
  assert.notEqual(base.stateHash, nextSeed.stateHash)
  assert.notEqual(base.stateHash, nextEnvironment.stateHash)
})

test("canonical anchors and normalized visual channels stay finite", () => {
  const state = evaluateCanonicalPlant({ seed: "bounds", ageDays: 119, environment: NEUTRAL_PLANT_ENVIRONMENT })
  const numbers = [
    ...state.visualRig.leaves.flatMap((leaf) => [leaf.anchor.x, leaf.anchor.y, leaf.anchor.z]),
    ...(state.visualRig.stem?.segments.flatMap((segment) => [segment.startX, segment.endX, segment.startY, segment.endY, segment.length]) ?? []),
    ...(state.visualRig.flowerAnchor ? [state.visualRig.flowerAnchor.x, state.visualRig.flowerAnchor.y, state.visualRig.flowerAnchor.z] : []),
  ]
  assert.ok(numbers.every(Number.isFinite))
  for (const leaf of state.visualRig.leaves) {
    for (const value of [leaf.channels.visibility, leaf.channels.unfold, leaf.channels.turgor, leaf.channels.senescence]) {
      assert.ok(value >= 0 && value <= 1)
    }
  }
})

test("organ identities and counts remain stable from seed to maturity while visibility changes", () => {
  const days = [0, 2, 10, 20, 28, 46, 61, 71, 84, 104, 119]
  const snapshots = days.map((ageDays) => evaluateCanonicalPlant({
    seed: "stable-organ-fixture",
    ageDays,
    environment: NEUTRAL_PLANT_ENVIRONMENT,
  }))
  for (const state of snapshots) {
    assert.equal(state.organs.stem.internodes.length, 12)
    assert.equal(state.organs.leaves.length, 12)
    assert.equal(state.organs.cotyledons.length, 2)
    assert.equal(state.organs.roots.laterals.length, 8)
    assert.equal(state.organs.discFlorets.length, 420)
    assert.deepEqual(state.organs.leaves.map((leaf) => leaf.id), Array.from({ length: 12 }, (_, index) => index))
    assert.deepEqual(state.organs.discFlorets.map((floret) => floret.id), Array.from({ length: 420 }, (_, index) => index))
  }
  assert.equal(snapshots[0].organs.flower.visibility, 0)
  assert.ok(snapshots.at(-1).organs.flower.visibility > 0)
})


test("canonical state selects the eight natural-reference watercolor poses", () => {
  const starts = [0, 10, 20, 28, 46, 71, 86, 104]
  starts.forEach((ageDays, index) => {
    const state = evaluateCanonicalPlant({ seed: "watercolor-keyframes", ageDays, environment: NEUTRAL_PLANT_ENVIRONMENT })
    assert.equal(state.keyframe.index, index)
    assert.equal(state.keyframe.progress, 0)
  })
  const mature = evaluateCanonicalPlant({ seed: "watercolor-keyframes", ageDays: 119, environment: NEUTRAL_PLANT_ENVIRONMENT })
  assert.equal(mature.keyframe.index, 7)
  assert.equal(mature.keyframe.progress, 1)
})


test("canonical watercolor pose selection follows supplied thermal time", () => {
  const state = evaluateCanonicalPlant({ seed: "gdd-keyframe", ageDays: 0, thermalTimeGdd: 1048, environment: NEUTRAL_PLANT_ENVIRONMENT })
  assert.equal(state.growth.timeBasis, "gdd")
  assert.equal(state.growth.biologicalAgeDays, 46)
  assert.equal(state.keyframe.index, 4)
  assert.equal(state.keyframe.progress, 0)
})
