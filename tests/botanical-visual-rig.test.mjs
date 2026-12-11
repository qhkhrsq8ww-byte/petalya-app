import test from "node:test"
import assert from "node:assert/strict"
import { stemAnchorAt, stemCenterlineX } from "../src/botanical/core/stem-anchors.ts"
import { mapFlowerVisualChannels, mapLeafVisualChannels } from "../src/botanical/core/visual-rig.ts"

test("stem anchors share the exact renderer centerline at every organ height", () => {
  const height = 1.42
  const lean = 3.8
  for (const ratio of [0, 0.13, 0.25, 0.5, 0.78, 1]) {
    const anchor = stemAnchorAt(height, lean, ratio)
    assert.equal(anchor.x, stemCenterlineX(lean, ratio))
    assert.ok(Math.abs(anchor.y - height * ratio) < 1e-12)
    assert.equal(anchor.z, 0)
  }
})

test("stem anchor clamps ratios and remains finite for invalid dimensions", () => {
  assert.deepEqual(stemAnchorAt(1, 2, -4), { x: 0, y: 0, z: 0 })
  assert.deepEqual(stemAnchorAt(1, 2, 4), { x: 0.016, y: 1, z: 0 })
  assert.deepEqual(stemAnchorAt(Number.NaN, Number.NaN, 0.5), { x: 0, y: 0, z: 0 })
})

test("leaf droop and turgor do not change independent length and width channels", () => {
  const upright = mapLeafVisualChannels({ visibility: 0.9, unfold: 0.65, droop: 0.1, turgor: 1.1, senescence: 0.1 })
  const wilted = mapLeafVisualChannels({ visibility: 0.9, unfold: 0.65, droop: 0.7, turgor: 0.85, senescence: 0.1 })
  assert.equal(upright.lengthScale, wilted.lengthScale)
  assert.equal(upright.widthScale, wilted.widthScale)
  assert.notEqual(upright.droop, wilted.droop)
  assert.notEqual(upright.turgor, wilted.turgor)
})

test("leaf visual channels are bounded and deterministic", () => {
  const input = { visibility: 2, unfold: 0.5, droop: 3, turgor: 2, senescence: -1 }
  const result = mapLeafVisualChannels(input)
  assert.deepEqual(result, mapLeafVisualChannels(input))
  for (const value of [result.visibility, result.unfold, result.turgor, result.senescence]) {
    assert.ok(value >= 0 && value <= 1)
  }
  assert.ok(result.droop >= 0 && result.droop <= 0.8)
})

test("flower visual channels keep bud volume, bract spread, ray opening and disc anthesis separate", () => {
  const bud = mapFlowerVisualChannels({ visibility: 1, budScale: 0.8, openness: 0, bractScale: 0.7, rayFloretAbscission: 0, anthesisProgress: 0, discMaturity: 0, seedFill: 0, headDroop: 0 })
  const bloom = mapFlowerVisualChannels({ visibility: 1, budScale: 0.8, openness: 0.8, bractScale: 0.9, rayFloretAbscission: 0.1, anthesisProgress: 0.65, discMaturity: 0.2, seedFill: 0.1, headDroop: 0.2 })
  assert.ok(bud.budVolume > bloom.budVolume)
  assert.ok(bloom.bractSpread > bud.bractSpread)
  assert.ok(bloom.rayOpening > bud.rayOpening)
  assert.ok(bloom.discAnthesis > bud.discAnthesis)
  assert.equal(bloom.discMaturity, 0.2)
  assert.equal(bloom.seedFill, 0.1)
})
