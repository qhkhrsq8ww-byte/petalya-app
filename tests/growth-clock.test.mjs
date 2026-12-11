import test from "node:test"
import assert from "node:assert/strict"
import { evaluateGrowthClock, GROWTH_DAY_MS, resolveGrowthAgeDays } from "../src/botanical/core/clock.ts"

const plantedAt = "2026-01-01T12:00:00.000Z"

test("growth clock advances only at whole 24-hour boundaries", () => {
  assert.equal(resolveGrowthAgeDays(plantedAt, "2026-01-02T11:59:59.999Z"), 0)
  assert.equal(resolveGrowthAgeDays(plantedAt, "2026-01-02T12:00:00.000Z"), 1)
  assert.equal(resolveGrowthAgeDays(plantedAt, "2026-01-04T12:00:00.000Z"), 3)
})

test("growth clock is deterministic and independent of machine timezone", () => {
  const first = evaluateGrowthClock(plantedAt, "2026-01-03T18:30:00.000Z")
  const second = evaluateGrowthClock(plantedAt, "2026-01-03T18:30:00.000Z")
  assert.deepEqual(first, second)
  assert.equal(first.ageDays, 2)
  assert.equal(first.nextDayAtMs, Date.parse(plantedAt) + 3 * GROWTH_DAY_MS)
})

test("future planting instants safely remain at day zero", () => {
  assert.equal(resolveGrowthAgeDays("2026-01-03T00:00:00.000Z", "2026-01-01T00:00:00.000Z"), 0)
  const snapshot = evaluateGrowthClock("2026-01-03T00:00:00.000Z", "2026-01-01T00:00:00.000Z")
  assert.equal(snapshot.elapsedMs, 0)
  assert.equal(snapshot.nextDayAtMs, Date.parse("2026-01-04T00:00:00.000Z"))
})

test("invalid timestamps fail loudly rather than silently corrupting age", () => {
  assert.throws(() => resolveGrowthAgeDays("not-a-date", plantedAt), /invalid plantedAt/)
  assert.throws(() => resolveGrowthAgeDays(plantedAt, Number.NaN), /invalid observedAt/)
})

test("numeric epoch and Date inputs are supported", () => {
  const start = Date.parse(plantedAt)
  assert.equal(resolveGrowthAgeDays(new Date(start), start + 5 * GROWTH_DAY_MS), 5)
})


test("growth day remains 24 elapsed hours across a daylight-saving offset change", () => {
  const planted = "2026-03-07T12:00:00-05:00"
  const beforeElapsedBoundary = "2026-03-08T12:59:59.999-04:00"
  const exactElapsedBoundary = "2026-03-08T13:00:00-04:00"
  assert.equal(resolveGrowthAgeDays(planted, beforeElapsedBoundary), 0)
  assert.equal(resolveGrowthAgeDays(planted, exactElapsedBoundary), 1)
  assert.equal(evaluateGrowthClock(planted, exactElapsedBoundary).nextDayAtMs, Date.parse(planted) + GROWTH_DAY_MS * 2)
})
