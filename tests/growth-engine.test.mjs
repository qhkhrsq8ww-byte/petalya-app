import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth, hashSeed, mulberry32 } from "../src/botanical/core/growth.ts"
import { SUNFLOWER_SPECIES } from "../src/botanical/species/sunflower.ts"

test("same seed and day always reconstruct the same state", () => {
  assert.deepEqual(evaluateGrowth({ seed: "sunflower-01", ageDays: 42 }), evaluateGrowth({ seed: "sunflower-01", ageDays: 42 }))
})

test("different seeds create stable individual variation", () => {
  const a = evaluateGrowth({ seed: "a", ageDays: 60 })
  const b = evaluateGrowth({ seed: "b", ageDays: 60 })
  assert.notEqual(a.variation.stemLean, b.variation.stemLean)
  assert.equal(a.variation.stemLean, evaluateGrowth({ seed: "a", ageDays: 60 }).variation.stemLean)
})

test("age is clamped, non-finite input is safe, and stages follow the lab-only profile", () => {
  assert.equal(evaluateGrowth({ seed: "x", ageDays: -10 }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: 999 }).ageDays, 80)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: Number.NaN }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: Number.POSITIVE_INFINITY }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: 60 }).stage, "blooming")
})

test("seed hash and PRNG are deterministic", () => {
  assert.equal(hashSeed("petalya"), hashSeed("petalya"))
  const first = mulberry32(hashSeed("petalya"))
  const second = mulberry32(hashSeed("petalya"))
  assert.deepEqual([first(), first(), first()], [second(), second(), second()])
})

test("all lifecycle boundaries are injected from the sunflower species definition", () => {
  const seed = "boundary"
  const devRate = evaluateGrowth({ seed, ageDays: 1 }).variation.devRate
  for (const stage of SUNFLOWER_SPECIES.stages) {
    const atStart = evaluateGrowth({ seed, ageDays: (stage.startDay + 0.000001) / devRate })
    assert.equal(atStart.stage, stage.id)
  }
  assert.equal(evaluateGrowth({ seed, ageDays: 80 }).stage, "fading")
  assert.deepEqual(SUNFLOWER_SPECIES.lifecycle, { labFixtureDays: 80, virtualCycleDays: 35, naturalReferenceDays: 85, cycleEndRule: "seed" })
})

test("growth parameters remain finite and bounded across the whole lab timeline", () => {
  for (let day = 0; day <= 80; day += 1) {
    const state = evaluateGrowth({ seed: "timeline-check", ageDays: day })
    for (const value of [state.stemHeight, state.emergence, state.leafUnfold, state.budScale, state.flowerOpen, state.variation.stemLean, state.variation.leafSpread, state.variation.bloomScale, state.senescence]) {
      assert.ok(Number.isFinite(value), `non-finite parameter on day ${day}`)
    }
    assert.ok(state.stemHeight >= 0)
    assert.ok(state.emergence >= 0 && state.emergence <= 1)
    assert.ok(state.leafUnfold >= 0 && state.leafUnfold <= 1)
    assert.ok(state.budScale >= 0 && state.budScale <= 1)
    assert.ok(state.flowerOpen >= 0 && state.flowerOpen <= 1)
    assert.ok(state.senescence >= 0 && state.senescence <= 1)
  }
})


test("senescence begins after peak bloom and progresses monotonically in biological time", () => {
  const seed = "senescence"
  const devRate = evaluateGrowth({ seed, ageDays: 1 }).variation.devRate
  const states = Array.from({ length: 81 }, (_, biologicalDay) => evaluateGrowth({ seed, ageDays: biologicalDay / devRate }))
  assert.equal(states[75].senescence, 0)
  assert.equal(states[76].senescence, 0)
  assert.equal(states[80].senescence, 1)
  for (let day = 1; day <= 80; day += 1) {
    assert.ok(states[day].senescence >= states[day - 1].senescence, `senescence regressed on biological day ${day}`)
  }
  assert.equal(states[80].stage, "fading")
  assert.equal(states[80].budScale, 1)
})


test("vegetative growth is monotonic and flowering opens progressively", () => {
  const states = Array.from({ length: 81 }, (_, ageDays) => evaluateGrowth({ seed: "continuity", ageDays }))
  for (let day = 1; day <= 55; day += 1) {
    assert.ok(states[day].stemHeight >= states[day - 1].stemHeight, `stem height regressed on day ${day}`)
    assert.ok(states[day].leafCount >= states[day - 1].leafCount, `leaf count regressed on day ${day}`)
  }
  assert.ok(states[56].flowerOpen < states[60].flowerOpen)
  assert.ok(states[60].flowerOpen < states[75].flowerOpen)
  assert.equal(states[75].flowerOpen, 1)
})


test("seed emergence starts from zero and reaches a visible sprout deterministically", () => {
  const seed = "emergence"
  const devRate = evaluateGrowth({ seed, ageDays: 1 }).variation.devRate
  const states = Array.from({ length: 9 }, (_, biologicalDay) => evaluateGrowth({ seed, ageDays: biologicalDay / devRate }))
  assert.equal(states[0].emergence, 0)
  assert.equal(states[1].emergence, 0)
  assert.equal(states[5].emergence, 1)
  for (let day = 1; day < states.length; day += 1) {
    assert.ok(states[day].emergence >= states[day - 1].emergence)
    assert.ok(states[day].stemHeight >= states[day - 1].stemHeight)
  }
})


test("seed-level development rate is deterministic and creates same-day individual phenology", () => {
  const seeds = ["seed-a", "seed-b", "seed-c", "seed-d", "seed-e"]
  const states = seeds.map((seed) => evaluateGrowth({ seed, ageDays: 56 }))
  const replay = seeds.map((seed) => evaluateGrowth({ seed, ageDays: 56 }))
  assert.deepEqual(states, replay)
  assert.ok(states.every((state) => state.variation.devRate >= 0.92 && state.variation.devRate <= 1.08))
  assert.ok(new Set(states.map((state) => state.variation.devRate)).size >= 3)
  const flowerOpenness = states.map((state) => state.flowerOpen)
  assert.ok(Math.max(...flowerOpenness) - Math.min(...flowerOpenness) > 0.25)
  assert.ok(states.every((state) => Math.abs(state.biologicalAgeDays - state.ageDays * state.response.pace * state.variation.devRate) < 1e-9))
})


test("virtual and natural-reference cycles map onto the same canonical species curve", () => {
  const virtual = evaluateGrowth({ seed: "cycle-map", ageDays: 17.5, timeScale: "virtual-cycle" })
  const natural = evaluateGrowth({ seed: "cycle-map", ageDays: 42.5, timeScale: "natural-reference" })
  assert.equal(virtual.timeScale, "virtual-cycle")
  assert.equal(natural.timeScale, "natural-reference")
  assert.equal(virtual.biologicalAgeDays, natural.biologicalAgeDays)
  assert.equal(virtual.stateHash === natural.stateHash, false)
  const virtualEnd = evaluateGrowth({ seed: "cycle-map", ageDays: 35, timeScale: "virtual-cycle" })
  const naturalEnd = evaluateGrowth({ seed: "cycle-map", ageDays: 85, timeScale: "natural-reference" })
  assert.equal(virtualEnd.biologicalAgeDays, naturalEnd.biologicalAgeDays)
  const afterBaseline = evaluateGrowth({ seed: "cycle-map", ageDays: 40, timeScale: "virtual-cycle" })
  assert.equal(afterBaseline.biologicalAgeDays, 80)
  assert.equal(afterBaseline.stage, "fading")
})
