import test from "node:test"
import assert from "node:assert/strict"
import { evaluatePlantAt } from "../src/botanical/core/plant.ts"

test("plant state reconstructs after an offline interval without ticking", () => {
  const plantedAt = "2026-01-01T08:30:00.000Z"
  const firstVisit = evaluatePlantAt({ seed: "offline-sunflower", plantedAt, observedAt: "2026-01-03T09:00:00.000Z" })
  const returnVisit = evaluatePlantAt({ seed: "offline-sunflower", plantedAt, observedAt: "2026-01-08T09:00:00.000Z" })
  assert.equal(firstVisit.clock.ageDays, 2)
  assert.equal(returnVisit.clock.ageDays, 7)
  assert.equal(returnVisit.growth.ageDays, 7)
  assert.deepEqual(returnVisit, evaluatePlantAt({ seed: "offline-sunflower", plantedAt, observedAt: "2026-01-08T09:00:00.000Z" }))
})

test("plant identity changes deterministic morphology but not clock age", () => {
  const input = { plantedAt: "2026-02-01T00:00:00.000Z", observedAt: "2026-03-03T00:00:00.000Z" }
  const a = evaluatePlantAt({ ...input, seed: "plant-a" })
  const b = evaluatePlantAt({ ...input, seed: "plant-b" })
  assert.equal(a.clock.ageDays, b.clock.ageDays)
  assert.notEqual(a.growth.variation.stemLean, b.growth.variation.stemLean)
})


test("canonical product plant evaluation defaults to the species virtual cycle", () => {
  const plantedAt = "2026-01-01T00:00:00.000Z"
  const virtual = evaluatePlantAt({ seed: "product-cycle", plantedAt, observedAt: "2026-01-18T12:00:00.000Z" })
  const natural = evaluatePlantAt({ seed: "product-cycle", plantedAt, observedAt: "2026-01-18T12:00:00.000Z", timeScale: "natural-reference" })
  assert.equal(virtual.clock.ageDays, 17)
  assert.equal(virtual.growth.timeScale, "virtual-cycle")
  assert.equal(natural.growth.timeScale, "natural-reference")
  assert.notEqual(virtual.growth.biologicalAgeDays, natural.growth.biologicalAgeDays)
})
