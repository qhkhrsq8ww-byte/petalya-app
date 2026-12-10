import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth } from "../src/botanical/core/growth.ts"
import { describePlantOrgans } from "../src/botanical/core/organs.ts"
import { SUNFLOWER_MORPHOLOGY } from "../src/botanical/species/sunflower.ts"
import { mapHumanRhythmsToEnvironment } from "../src/botanical/core/environment.ts"

test("organ model is deterministic for a fixed seed and fractional age", () => {
  const state = evaluateGrowth({ seed: "organ-test", ageDays: 60.375 })
  assert.equal(state.ageDays, 60.375)
  assert.deepEqual(describePlantOrgans(state), describePlantOrgans(state))
})

test("sunflower leaf primordia unfold continuously rather than popping in as a full leaf", () => {
  const before = describePlantOrgans(evaluateGrowth({ seed: "leaf-test", ageDays: 12.1 }))
  const during = describePlantOrgans(evaluateGrowth({ seed: "leaf-test", ageDays: 14.1 }))
  const after = describePlantOrgans(evaluateGrowth({ seed: "leaf-test", ageDays: 17.1 }))
  const first = (model) => model.leaves.find((leaf) => leaf.id === 0)
  assert.ok(first(before))
  assert.ok(first(during).visibility > first(before).visibility)
  assert.ok(first(after).visibility >= first(during).visibility)
  assert.ok(first(during).length > first(before).length)
})

test("sunflower phyllotaxis follows golden-angle divergence with stable seed phase", () => {
  const a = describePlantOrgans(evaluateGrowth({ seed: "same", ageDays: 35 }))
  const b = describePlantOrgans(evaluateGrowth({ seed: "same", ageDays: 35 }))
  const c = describePlantOrgans(evaluateGrowth({ seed: "different", ageDays: 35 }))
  assert.equal(a.leaves[0].angle, b.leaves[0].angle)
  assert.notEqual(a.leaves[0].angle, c.leaves[0].angle)
  assert.ok(Math.abs(a.leaves[1].angle - a.leaves[0].angle) > 2)
})

test("stem exposes species-specific internode parameters", () => {
  const model = describePlantOrgans(evaluateGrowth({ seed: "stem-test", ageDays: 50 }))
  assert.equal(model.stem.internodes.length, SUNFLOWER_MORPHOLOGY.stem.internodeCount)
  assert.ok(model.stem.internodes.every((length) => length > 0))
})

test("capitulum descriptor carries species-specific ray and disc floret counts", () => {
  const seedling = describePlantOrgans(evaluateGrowth({ seed: "flower-test", ageDays: 15 }))
  const bloom = describePlantOrgans(evaluateGrowth({ seed: "flower-test", ageDays: 65 }))
  assert.equal(seedling.flower, null)
  assert.ok(bloom.flower)
  assert.equal(bloom.flower.rayFloretCount, SUNFLOWER_MORPHOLOGY.capitulum.rayFlorets)
  assert.equal(bloom.flower.discFloretCount, SUNFLOWER_MORPHOLOGY.capitulum.discFlorets)
  assert.ok(bloom.flower.openness > 0)
})

test("phenotype variation is stable per seed and differs between seeds", () => {
  const a = evaluateGrowth({ seed: "phenotype-a", ageDays: 45 })
  const repeat = evaluateGrowth({ seed: "phenotype-a", ageDays: 45 })
  const b = evaluateGrowth({ seed: "phenotype-b", ageDays: 45 })
  assert.deepEqual(a.variation, repeat.variation)
  assert.notDeepEqual(a.variation, b.variation)
  assert.notEqual(a.stateHash, b.stateHash)
})

test("all organ parameters remain finite and bounded over representative ages", () => {
  for (const age of [0, 4.5, 12, 28.75, 45, 65, 79.5, 80]) {
    const model = describePlantOrgans(evaluateGrowth({ seed: "finite-test", ageDays: age }))
    for (const leaf of model.leaves) {
      for (const value of [leaf.angle, leaf.heightRatio, leaf.length, leaf.widthRatio, leaf.droop, leaf.visibility]) {
        assert.ok(Number.isFinite(value), `invalid leaf parameter at day ${age}`)
      }
      assert.ok(leaf.visibility >= 0 && leaf.visibility <= 1)
    }
  }
})


test("environment cues are deterministic, bounded, and neutral by default", async () => {
  const { NEUTRAL_PLANT_ENVIRONMENT } = await import("../src/botanical/core/environment.ts")
  assert.deepEqual(mapHumanRhythmsToEnvironment({ movement: 0.7, sleep: 0.8, heartRateTrend: 0.6 }), { light: 0.7, water: 0.8, temperature: 0.6 })
  assert.deepEqual(evaluateGrowth({ seed: "neutral", ageDays: 40 }).environment, NEUTRAL_PLANT_ENVIRONMENT)
  assert.deepEqual(mapHumanRhythmsToEnvironment({ movement: 8, sleep: -2, heartRateTrend: Number.NaN }), { light: 1, water: 0, temperature: 0.5 })
})

test("environment rhythm trends affect pace, posture, leaf phenotype, flower color and flowering duration", () => {
  const env = mapHumanRhythmsToEnvironment({ movement: 0.2, sleep: 0.9, heartRateTrend: 0.5 })
  const lowLight = evaluateGrowth({ seed: "same-genotype", ageDays: 60, environment: env })
  const repeat = evaluateGrowth({ seed: "same-genotype", ageDays: 60, environment: env })
  const neutral = evaluateGrowth({ seed: "same-genotype", ageDays: 60 })
  assert.deepEqual(lowLight, repeat)
  assert.notEqual(lowLight.stateHash, neutral.stateHash)
  assert.notEqual(lowLight.response.pace, neutral.response.pace)
  assert.notEqual(lowLight.biologicalAgeDays, neutral.biologicalAgeDays)
  assert.equal(lowLight.posture, "poised")
  const a = describePlantOrgans(lowLight)
  const b = describePlantOrgans(neutral)
  assert.notEqual(a.leaves[0].length, b.leaves[0].length)
  assert.notEqual(a.leaves[0].droop, b.leaves[0].droop)
  assert.equal(a.flower?.rayFloretCount, b.flower?.rayFloretCount)
  assert.notEqual(a.flower?.scale, b.flower?.scale)
  assert.notEqual(a.flower?.colorHue, b.flower?.colorHue)
  assert.notEqual(a.flower?.colorSaturation, b.flower?.colorSaturation)
  assert.notEqual(lowLight.response.floweringDurationDays, neutral.response.floweringDurationDays)
})


test("each rhythm dimension contributes to pace and bounded plant phenotype", () => {
  const neutral = evaluateGrowth({ seed: "rhythm-axis", ageDays: 65 })
  const base = describePlantOrgans(neutral)
  for (const input of [
    { movement: 0.9, sleep: 0.5, heartRateTrend: 0.5 },
    { movement: 0.5, sleep: 0.9, heartRateTrend: 0.5 },
    { movement: 0.5, sleep: 0.5, heartRateTrend: 0.9 },
  ]) {
    const environment = mapHumanRhythmsToEnvironment(input)
    const state = evaluateGrowth({ seed: "rhythm-axis", ageDays: 65, environment })
    const organs = describePlantOrgans(state)
    assert.notEqual(state.response.pace, neutral.response.pace)
    assert.notEqual(organs.leaves[0].length, base.leaves[0].length)
    assert.notEqual(organs.flower?.colorHue, base.flower?.colorHue)
    assert.notEqual(state.response.floweringDurationDays, neutral.response.floweringDurationDays)
  }
})
