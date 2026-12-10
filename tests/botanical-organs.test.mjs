import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth } from "../src/botanical/core/growth.ts"
import { describePlantOrgans } from "../src/botanical/core/organs.ts"

test("organ model is deterministic for a fixed seed and age", () => {
  const state = evaluateGrowth({ seed: "organ-test", ageDays: 60 })
  assert.deepEqual(describePlantOrgans(state), describePlantOrgans(state))
})

test("leaf organ count follows biological state and grows across stages", () => {
  const early = describePlantOrgans(evaluateGrowth({ seed: "leaf-test", ageDays: 12 }))
  const mature = describePlantOrgans(evaluateGrowth({ seed: "leaf-test", ageDays: 45 }))
  assert.ok(mature.leaves.length > early.leaves.length)
  assert.equal(mature.leaves.length, evaluateGrowth({ seed: "leaf-test", ageDays: 45 }).leafCount)
})

test("seedling has no mature flower organ; blooming has an open flower descriptor", () => {
  const seedling = describePlantOrgans(evaluateGrowth({ seed: "flower-test", ageDays: 15 }))
  const bloom = describePlantOrgans(evaluateGrowth({ seed: "flower-test", ageDays: 65 }))
  assert.equal(seedling.flower, null)
  assert.ok(bloom.flower)
  assert.ok(bloom.flower.openness > 0)
})

test("organ model remains renderer independent and contains finite parameters", () => {
  const model = describePlantOrgans(evaluateGrowth({ seed: "finite-test", ageDays: 80 }))
  assert.ok(model.stem)
  for (const leaf of model.leaves) {
    assert.ok(Number.isFinite(leaf.length))
    assert.ok(Number.isFinite(leaf.angle))
    assert.ok(Number.isFinite(leaf.droop))
  }
})
