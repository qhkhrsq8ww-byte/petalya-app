import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth } from "../src/botanical/core/growth.ts"
import { describePlantOrgans, ORGAN_ARCHETYPE_REGISTRY, OrganArchetypeRegistry } from "../src/botanical/core/organs.ts"
import { SUNFLOWER_MORPHOLOGY, SUNFLOWER_SPECIES } from "../src/botanical/species/sunflower.ts"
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

test("stem internodes elongate in sequence and node positions are cumulative", () => {
  const early = describePlantOrgans(evaluateGrowth({ seed: "stem-test", ageDays: 12 }))
  const middle = describePlantOrgans(evaluateGrowth({ seed: "stem-test", ageDays: 28 }))
  const mature = describePlantOrgans(evaluateGrowth({ seed: "stem-test", ageDays: 50 }))
  assert.equal(mature.stem.internodes.length, SUNFLOWER_MORPHOLOGY.stem.internodeCount)
  assert.ok(early.stem.internodes[0] > 0)
  assert.ok(early.stem.internodes[8] < middle.stem.internodes[8])
  assert.ok(middle.stem.internodes[8] < mature.stem.internodes[8])
  assert.ok(mature.stem.internodes.every((length) => length > 0))
  assert.ok(mature.stem.nodeHeights.every((height, index) =>
    Math.abs(height - mature.stem.internodes.slice(0, index + 1).reduce((sum, length) => sum + length, 0)) < 1e-9))
  assert.ok(mature.stem.nodeHeights.every((height, index) => index === 0 || height > mature.stem.nodeHeights[index - 1]))
  assert.ok(Math.abs(mature.stem.height - mature.stem.nodeHeights.at(-1)) < 1e-9)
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


test("rhythm responses are continuous around the neutral point", () => {
  const samples = [0.499, 0.5, 0.501].map((value) => evaluateGrowth({ seed: "smooth-rhythm", ageDays: 60, environment: mapHumanRhythmsToEnvironment({ movement: value, sleep: 0.5, heartRateTrend: 0.5 }) }))
  for (const state of samples) {
    assert.equal(state.posture, "poised")
    for (const value of Object.values(state.response)) assert.ok(Number.isFinite(value))
  }
  const paceStep = Math.abs(samples[2].response.pace - samples[0].response.pace)
  const leanStep = Math.abs(samples[2].response.postureLean - samples[0].response.postureLean)
  const hueStep = Math.abs(samples[2].response.flowerHueShift - samples[0].response.flowerHueShift)
  assert.ok(paceStep < 0.001)
  assert.ok(leanStep < 0.01)
  assert.ok(hueStep < 0.02)
})

test("extreme rhythm profiles keep all organ and phenotype values finite and bounded", () => {
  for (const level of [0, 1]) {
    const environment = mapHumanRhythmsToEnvironment({ movement: level, sleep: level, heartRateTrend: level })
    for (const age of [0, 8, 20, 35, 55, 65, 75, 80]) {
      const state = evaluateGrowth({ seed: "extreme-rhythm", ageDays: age, environment })
      const organs = describePlantOrgans(state)
      assert.ok(state.response.pace >= 0.92 && state.response.pace <= 1.08)
      assert.ok(state.response.postureLean >= -1.5 && state.response.postureLean <= 1.5)
      assert.ok(state.flowerOpen >= 0 && state.flowerOpen <= 1)
      assert.ok(state.response.leafVigor >= 0.82 && state.response.leafVigor <= 1.18)
      assert.ok(state.response.leafTurgor >= 0.82 && state.response.leafTurgor <= 1.18)
      assert.ok(state.response.bloomPotential >= 0.82 && state.response.bloomPotential <= 1.18)
      assert.ok(state.response.flowerSaturation >= 0 && state.response.flowerSaturation <= 1)
      assert.ok(state.response.floweringDurationDays >= 17.5 && state.response.floweringDurationDays <= 22.5)
      for (const leaf of organs.leaves) {
        for (const value of [leaf.length, leaf.widthRatio, leaf.droop, leaf.visibility]) assert.ok(Number.isFinite(value))
        assert.ok(leaf.droop >= 0 && leaf.droop <= 0.8)
      }
      if (organs.flower) {
        assert.ok(organs.flower.colorHue >= 30 && organs.flower.colorHue <= 56)
        assert.ok(organs.flower.colorSaturation >= 0 && organs.flower.colorSaturation <= 1)
      }
    }
  }
})

test("lifecycle stage order never reverses under extreme rhythm profiles", () => {
  const order = ["germination", "seedling", "budding", "blooming", "fading"]
  for (const level of [0, 1]) {
    const environment = mapHumanRhythmsToEnvironment({ movement: level, sleep: level, heartRateTrend: level })
    let last = 0
    for (let age = 0; age <= 80; age += 0.25) {
      const stage = evaluateGrowth({ seed: "stage-order", ageDays: age, environment }).stage
      const index = order.indexOf(stage)
      assert.ok(index >= last, `stage reversed at day ${age} for rhythm ${level}`)
      last = index
    }
  }
})


test("sunflower forms a deterministic taproot and lateral root system after germination", () => {
  const seed = describePlantOrgans(evaluateGrowth({ seed: "root-system", ageDays: 0 }))
  const early = describePlantOrgans(evaluateGrowth({ seed: "root-system", ageDays: 5 }))
  const mature = describePlantOrgans(evaluateGrowth({ seed: "root-system", ageDays: 28 }))
  assert.equal(seed.roots, null)
  assert.ok(early.roots)
  assert.ok(mature.roots)
  assert.ok(mature.roots.taproot.length > early.roots.taproot.length)
  assert.ok(mature.roots.laterals.length >= early.roots.laterals.length)
  assert.deepEqual(mature.roots, describePlantOrgans(evaluateGrowth({ seed: "root-system", ageDays: 28 })).roots)
})

test("cotyledons emerge as a pair, unfold, then senesce as true leaves take over", () => {
  const before = describePlantOrgans(evaluateGrowth({ seed: "cotyledons", ageDays: 2 }))
  const opening = describePlantOrgans(evaluateGrowth({ seed: "cotyledons", ageDays: 3.5 }))
  const mature = describePlantOrgans(evaluateGrowth({ seed: "cotyledons", ageDays: 10 }))
  const fading = describePlantOrgans(evaluateGrowth({ seed: "cotyledons", ageDays: 22 }))
  assert.equal(before.cotyledons.length, 0)
  assert.equal(opening.cotyledons.length, 2)
  assert.equal(mature.cotyledons.length, 2)
  assert.ok(mature.cotyledons[0].visibility > opening.cotyledons[0].visibility)
  assert.ok(fading.cotyledons.every((cotyledon) => cotyledon.visibility < mature.cotyledons[0].visibility))
})


test("leaf nodes align to a deterministic stem node sequence and expose petiole growth", () => {
  const early = describePlantOrgans(evaluateGrowth({ seed: "petiole-nodes", ageDays: 12 }))
  const mature = describePlantOrgans(evaluateGrowth({ seed: "petiole-nodes", ageDays: 45 }))
  assert.ok(early.stem)
  assert.equal(early.stem.nodeHeights.length, 12)
  assert.equal(early.stem.nodeVisibility.length, 12)
  assert.equal(mature.stem?.nodeHeights.length, 12)
  assert.ok(early.stem.nodeVisibility.some((visibility) => visibility < 0.99))
  assert.ok(mature.stem?.nodeVisibility.every((visibility) => visibility > 0.99))
  assert.ok(mature.leaves.every((leaf) => leaf.petioleLength > 0))
  assert.ok(mature.leaves.every((leaf) => leaf.heightRatio > 0 && leaf.heightRatio < 1))
  assert.ok(mature.leaves.at(-1).heightRatio < 1, "terminal leaf must remain below the flower head")
  assert.ok(mature.leaves.every((leaf, index) => leaf.heightRatio < mature.stem.nodeHeights[index] / mature.stem.height))
  assert.deepEqual(mature.stem?.nodeHeights, describePlantOrgans(evaluateGrowth({ seed: "petiole-nodes", ageDays: 45 })).stem?.nodeHeights)
  assert.deepEqual(mature.stem?.nodeVisibility, describePlantOrgans(evaluateGrowth({ seed: "petiole-nodes", ageDays: 45 })).stem?.nodeVisibility)
})


test("sunflower inflorescence expands, sheds ray florets and matures its disc continuously", () => {
  const bud = describePlantOrgans(evaluateGrowth({ seed: "head-maturity", ageDays: 42 })).flower
  const open = describePlantOrgans(evaluateGrowth({ seed: "head-maturity", ageDays: 62 })).flower
  const mature = describePlantOrgans(evaluateGrowth({ seed: "head-maturity", ageDays: 79 })).flower
  assert.ok(bud && open && mature)
  assert.ok(open.receptacleScale > bud.receptacleScale)
  assert.ok(open.bractScale >= bud.bractScale)
  assert.ok(mature.discMaturity > open.discMaturity)
  assert.ok(mature.rayFloretAbscission >= open.rayFloretAbscission)
  assert.ok(mature.headDroop >= open.headDroop)
  assert.ok(open.anthesisProgress > bud.anthesisProgress)
  assert.ok(mature.seedFill > open.seedFill)
  assert.equal(mature.rayFloretCount, bud.rayFloretCount)
  assert.equal(mature.discFloretCount, bud.discFloretCount)
})


test("species organ archetypes are resolved through the registry and unknown IDs fail loudly", () => {
  for (const id of ["herbaceous-stem", "alternate-leaves", "taproot-system", "capitulum"]) {
    assert.equal(ORGAN_ARCHETYPE_REGISTRY.has(id), true)
  }
  const registry = new OrganArchetypeRegistry()
  registry.register("test-organ", () => ({ leaves: [] }))
  assert.throws(() => registry.register("test-organ", () => ({})), /already registered/)
  const invalidSpecies = {
    ...SUNFLOWER_SPECIES,
    organArchetypes: ["missing-organ"],
  }
  assert.throws(() => describePlantOrgans(evaluateGrowth({ seed: "registry", ageDays: 30 }), invalidSpecies), /Unknown organ archetype/)
})


test("organ instance identity remains stable while each sunflower organ responds to age and rhythm", () => {
  const seed = "stable-organ-identity"
  const make = (ageDays, level) => describePlantOrgans(evaluateGrowth({
    seed,
    ageDays,
    environment: mapHumanRhythmsToEnvironment({ movement: level, sleep: level, heartRateTrend: level }),
  }))
  const early = make(58, 0.5)
  const later = make(62, 0.5)
  const lowRhythm = make(62, 0.15)
  assert.deepEqual(early.leaves.map((leaf) => leaf.id), later.leaves.map((leaf) => leaf.id))
  assert.deepEqual(later.leaves.map((leaf) => leaf.id), lowRhythm.leaves.map((leaf) => leaf.id))
  assert.deepEqual(later.flower.rayFlorets.map((floret) => floret.id), lowRhythm.flower.rayFlorets.map((floret) => floret.id))
  assert.deepEqual(later.flower.discFlorets.map((floret) => floret.id), lowRhythm.flower.discFlorets.map((floret) => floret.id))
  assert.notEqual(later.leaves[0].droop, lowRhythm.leaves[0].droop)
  assert.notEqual(later.leaves[0].bladeCurvature, lowRhythm.leaves[0].bladeCurvature)
  assert.notEqual(later.flower.colorHue, lowRhythm.flower.colorHue)
  assert.notEqual(later.flower.rayFlorets[0].openness, lowRhythm.flower.rayFlorets[0].openness)
})

test("organ geometry changes continuously across small time and rhythm increments", () => {
  const seed = "organ-continuity"
  const sample = (ageDays, movement) => describePlantOrgans(evaluateGrowth({
    seed,
    ageDays,
    environment: mapHumanRhythmsToEnvironment({ movement, sleep: 0.5, heartRateTrend: 0.5 }),
  }))
  for (const age of [12, 28, 42, 58, 66, 76]) {
    const before = sample(age, 0.5)
    const after = sample(age + 0.05, 0.5)
    const a = before.leaves[0]
    const b = after.leaves[0]
    if (a && b) {
      assert.ok(Math.abs(b.length - a.length) < 0.02, `leaf length jumped at day ${age}`)
      assert.ok(Math.abs(b.droop - a.droop) < 0.02, `leaf droop jumped at day ${age}`)
    }
    if (before.flower && after.flower) {
      assert.ok(Math.abs(after.flower.openness - before.flower.openness) < 0.03, `flower openness jumped at day ${age}`)
      assert.ok(Math.abs(after.flower.headDroop - before.flower.headDroop) < 0.02, `head droop jumped at day ${age}`)
    }
  }
  const low = sample(62, 0.499)
  const high = sample(62, 0.501)
  assert.ok(Math.abs(low.leaves[0].length - high.leaves[0].length) < 0.002)
  assert.ok(Math.abs(low.leaves[0].droop - high.leaves[0].droop) < 0.002)
  assert.ok(Math.abs(low.flower.colorHue - high.flower.colorHue) < 0.02)
})


test("sunflower leaf-level curvature and rotation are stable per individual and vary across seeds", () => {
  const make = (seed) => describePlantOrgans(evaluateGrowth({ seed, ageDays: 34 })).leaves
  const first = make("leaf-geometry-a")
  const repeat = make("leaf-geometry-a")
  const other = make("leaf-geometry-b")
  assert.deepEqual(first.map((leaf) => [leaf.id, leaf.bladeCurvature, leaf.rotationOffset]), repeat.map((leaf) => [leaf.id, leaf.bladeCurvature, leaf.rotationOffset]))
  assert.ok(first.every((leaf) => leaf.bladeCurvature >= 0.07 && leaf.bladeCurvature <= 0.30))
  assert.ok(first.every((leaf) => leaf.rotationOffset >= -2.5 && leaf.rotationOffset <= 2.5))
  assert.notDeepEqual(first.map((leaf) => [leaf.bladeCurvature, leaf.rotationOffset]), other.map((leaf) => [leaf.bladeCurvature, leaf.rotationOffset]))
})


test("full sunflower lifecycle keeps organ identities and geometry valid at quarter-day samples", () => {
  const seed = "sunflower-full-cycle"
  const expectedLeafIds = Array.from({ length: SUNFLOWER_MORPHOLOGY.leaf.count }, (_, id) => id)
  const expectedRayIds = Array.from({ length: SUNFLOWER_MORPHOLOGY.capitulum.rayFlorets }, (_, id) => id)
  const expectedDiscIds = Array.from({ length: SUNFLOWER_MORPHOLOGY.capitulum.discFlorets }, (_, id) => id)
  let sawRoots = false
  let sawCotyledons = false
  let sawTrueLeaves = false
  let sawFlower = false
  let sawSeedFill = false
  for (let age = 0; age <= SUNFLOWER_SPECIES.lifecycle.labFixtureDays; age += 0.25) {
    const model = describePlantOrgans(evaluateGrowth({ seed, ageDays: age }))
    sawRoots ||= Boolean(model.roots)
    sawCotyledons ||= model.cotyledons.length === 2
    sawTrueLeaves ||= model.leaves.length > 0
    if (model.flower) {
      sawFlower = true
      sawSeedFill ||= model.flower.seedFill > 0.01
      assert.deepEqual(model.flower.rayFlorets.map((item) => item.id), expectedRayIds)
      assert.deepEqual(model.flower.discFlorets.map((item) => item.id), expectedDiscIds)
      for (const item of [...model.flower.rayFlorets, ...model.flower.discFlorets]) {
        for (const value of Object.values(item)) {
          if (typeof value === "number") assert.ok(Number.isFinite(value), `invalid floret at day ${age}`)
        }
      }
      assert.ok(model.flower.openness >= 0 && model.flower.openness <= 1)
      assert.ok(model.flower.seedFill >= 0 && model.flower.seedFill <= 1)
      assert.ok(model.flower.rayFloretAbscission >= 0 && model.flower.rayFloretAbscission <= 1)
    }
    assert.ok(model.leaves.length <= expectedLeafIds.length)
    assert.ok(model.leaves.every((leaf) => expectedLeafIds.includes(leaf.id)))
    assert.ok(model.leaves.every((leaf) => leaf.visibility >= 0 && leaf.visibility <= 1))
  }
  assert.ok(sawRoots, "root system should emerge")
  assert.ok(sawCotyledons, "cotyledons should emerge")
  assert.ok(sawTrueLeaves, "true leaves should emerge")
  assert.ok(sawFlower, "capitulum should develop")
  assert.ok(sawSeedFill, "disc florets should enter seed fill")
})
