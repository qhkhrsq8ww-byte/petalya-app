import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowth } from "../src/botanical/core/growth.ts"
import { describePlantOrgans } from "../src/botanical/core/organs.ts"

const at = (seed, ageDays) => describePlantOrgans(evaluateGrowth({ seed, ageDays }))

test("sunflower ray and disc florets are independent, stable organ instances", () => {
  const a = at("instance-seed", 60).flower
  const replay = at("instance-seed", 60).flower
  assert.ok(a)
  assert.equal(a.rayFlorets.length, 42)
  assert.equal(a.discFlorets.length, 420)
  assert.deepEqual(a.rayFlorets, replay.rayFlorets)
  assert.deepEqual(a.discFlorets, replay.discFlorets)
  assert.equal(new Set(a.rayFlorets.map((item) => item.id)).size, 42)
  assert.equal(new Set(a.discFlorets.map((item) => item.id)).size, 420)
  assert.ok(new Set(a.rayFlorets.map((item) => item.lengthScale)).size > 30)
  assert.ok(new Set(a.rayFlorets.map((item) => item.widthScale)).size > 30)
})

test("per-organ variation changes with plant seed but stays attached to organ identity", () => {
  const a = at("plant-a", 60).flower
  const b = at("plant-b", 60).flower
  assert.ok(a && b)
  assert.notEqual(a.rayFlorets[0].lengthScale, b.rayFlorets[0].lengthScale)
  assert.notEqual(a.discFlorets[12].sizeScale, b.discFlorets[12].sizeScale)
  assert.equal(a.rayFlorets[12].id, at("plant-a", 72).flower.rayFlorets[12].id)
  assert.equal(a.rayFlorets[12].lengthScale, at("plant-a", 72).flower.rayFlorets[12].lengthScale)
})

test("individual floret growth remains finite, bounded and continuous across fractional ages", () => {
  const a = at("continuity-seed", 60).flower
  const b = at("continuity-seed", 60.1).flower
  assert.ok(a && b)
  for (const floret of b.rayFlorets) {
    for (const value of [floret.angle, floret.lengthScale, floret.widthScale, floret.curvature, floret.openness, floret.hueShift, floret.saturationScale, floret.visibility]) {
      assert.ok(Number.isFinite(value))
    }
    assert.ok(floret.openness >= 0 && floret.openness <= 1)
    assert.ok(floret.visibility >= 0 && floret.visibility <= 1)
  }
  for (let i = 0; i < a.rayFlorets.length; i += 1) {
    assert.ok(Math.abs(a.rayFlorets[i].openness - b.rayFlorets[i].openness) < 0.02)
  }
  for (const floret of b.discFlorets) {
    assert.ok(floret.radiusRatio >= 0 && floret.radiusRatio <= 1)
    assert.ok(floret.maturity >= 0 && floret.maturity <= 1)
    assert.ok(floret.visibility >= 0 && floret.visibility <= 1)
  }
})

test("leaf instances retain unique IDs and seed-stable individual geometry", () => {
  const a = at("leaf-seed", 50).leaves
  const b = at("leaf-seed", 50).leaves
  assert.deepEqual(a, b)
  assert.equal(new Set(a.map((leaf) => leaf.id)).size, a.length)
  assert.ok(a.every((leaf) => leaf.length > 0 && leaf.widthRatio > 0))
  assert.ok(new Set(a.map((leaf) => leaf.lengthScale)).size > 5)
  assert.ok(new Set(a.map((leaf) => leaf.widthScale)).size > 5)
  assert.ok(new Set(a.map((leaf) => leaf.bladeCurvature)).size > 5)
  assert.equal(a[0].lengthScale, at("leaf-seed", 60).leaves[0].lengthScale)
})
