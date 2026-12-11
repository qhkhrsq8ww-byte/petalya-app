import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth, hashSeed, mulberry32, calendarDayToGdd, gddToReferenceDay } from "../src/botanical/core/growth.ts"

test("same seed and day always reconstruct the same state", () => {
  assert.deepEqual(evaluateGrowth({ seed: "sunflower-01", ageDays: 42 }), evaluateGrowth({ seed: "sunflower-01", ageDays: 42 }))
})

test("different seeds create stable individual variation", () => {
  const a = evaluateGrowth({ seed: "a", ageDays: 60 })
  const b = evaluateGrowth({ seed: "b", ageDays: 60 })
  assert.notEqual(a.variation.stemLean, b.variation.stemLean)
  assert.equal(a.variation.stemLean, evaluateGrowth({ seed: "a", ageDays: 60 }).variation.stemLean)
})

test("age remains uncompressed, non-finite input is safe, and stages follow the regional natural reference", () => {
  assert.equal(evaluateGrowth({ seed: "x", ageDays: -10 }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: 999 }).ageDays, 999)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: 999 }).biologicalAgeDays, 119)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: Number.NaN }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: Number.POSITIVE_INFINITY }).ageDays, 0)
  assert.equal(evaluateGrowth({ seed: "x", ageDays: 83 }).stage, "blooming")
})

test("seed hash and PRNG are deterministic", () => {
  assert.equal(hashSeed("petalya"), hashSeed("petalya"))
  const first = mulberry32(hashSeed("petalya"))
  const second = mulberry32(hashSeed("petalya"))
  assert.deepEqual([first(), first(), first()], [second(), second(), second()])
})

test("regional VE/R1/R4/R6 stage boundaries map consistently", () => {
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 9 }).stage, "germination")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 10 }).stage, "seedling")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 45 }).stage, "seedling")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 46 }).stage, "budding")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 70 }).stage, "budding")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 71 }).stage, "blooming")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 75 }).stage, "blooming")
  assert.equal(evaluateGrowth({ seed: "boundary", ageDays: 84 }).stage, "fading")
})

test("growth parameters remain finite and bounded across the whole lab timeline", () => {
  for (let day = 0; day <= 119; day += 1) {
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


test("senescence begins after peak bloom and progresses monotonically", () => {
  const states = Array.from({ length: 120 }, (_, ageDays) => evaluateGrowth({ seed: "senescence", ageDays }))
  assert.equal(states[83].senescence, 0)
  assert.equal(states[84].senescence, 0)
  assert.equal(states[119].senescence, 1)
  for (let day = 1; day <= 119; day += 1) {
    assert.ok(states[day].senescence >= states[day - 1].senescence, `senescence regressed on day ${day}`)
  }
  assert.equal(states[119].stage, "fading")
  assert.equal(states[119].budScale, 1)
})


test("vegetative growth is monotonic and flowering opens progressively", () => {
  const states = Array.from({ length: 120 }, (_, ageDays) => evaluateGrowth({ seed: "continuity", ageDays }))
  for (let day = 1; day <= 70; day += 1) {
    assert.ok(states[day].stemHeight >= states[day - 1].stemHeight, `stem height regressed on day ${day}`)
    assert.ok(states[day].leafCount >= states[day - 1].leafCount, `leaf count regressed on day ${day}`)
  }
  assert.ok(states[72].flowerOpen < states[78].flowerOpen)
  assert.ok(states[78].flowerOpen < states[84].flowerOpen)
  assert.equal(states[84].flowerOpen, 1)
})


test("seed emergence starts from zero and reaches a visible sprout deterministically", () => {
  const states = Array.from({ length: 12 }, (_, ageDays) => evaluateGrowth({ seed: "emergence", ageDays }))
  assert.equal(states[0].emergence, 0)
  assert.equal(states[1].emergence, 0)
  assert.equal(states[10].emergence, 1)
  for (let day = 1; day < states.length; day += 1) {
    assert.ok(states[day].emergence >= states[day - 1].emergence)
    assert.ok(states[day].stemHeight >= states[day - 1].stemHeight)
  }
})


test("published GDD thresholds map to the North Dakota reference days", () => {
  for (const [day, gdd] of [[10, 206], [20, 347], [28, 487], [46, 1048], [71, 1469], [84, 1889], [119, 2310]]) {
    assert.ok(Math.abs(calendarDayToGdd(day) - gdd) < 1e-9)
    assert.ok(Math.abs(gddToReferenceDay(gdd) - day) < 1e-9)
  }
})

test("actual GDD drives phenology independently of elapsed calendar age", () => {
  const byCalendar = evaluateGrowth({ seed: "gdd-vs-calendar", ageDays: 46 })
  const byGdd = evaluateGrowth({ seed: "gdd-vs-calendar", ageDays: 0, thermalTimeGdd: 1048 })
  assert.equal(byGdd.timeBasis, "gdd")
  assert.equal(byCalendar.timeBasis, "regional-calendar-fallback")
  assert.equal(byGdd.stage, "budding")
  assert.equal(byGdd.biologicalAgeDays, byCalendar.biologicalAgeDays)
  assert.equal(byGdd.budScale, byCalendar.budScale)
  assert.equal(byGdd.flowerOpen, byCalendar.flowerOpen)
})

test("GDD values clamp at physiological maturity and never run a virtual clock", () => {
  const mature = evaluateGrowth({ seed: "gdd-mature", ageDays: 1, thermalTimeGdd: 99999 })
  assert.equal(mature.thermalTimeGdd, 2310)
  assert.equal(mature.biologicalAgeDays, 119)
  assert.equal(mature.stage, "fading")
  assert.equal(mature.senescence, 1)
})
