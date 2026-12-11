/**
 * Growth Clock contract: one growth day is exactly 24 elapsed hours from plantedAt.
 * This is intentionally NOT a user-local calendar-day clock; timezone and DST do
 * not alter the boundary. A future local-natural-day product mode must persist an
 * IANA timezone and use a separate, explicitly versioned clock policy.
 * No timers or hidden wall-clock reads; safe to replay after offline periods.
 */
export const GROWTH_DAY_MS = 24 * 60 * 60 * 1000

export type ClockInstant = string | number | Date

export interface GrowthClockSnapshot {
  ageDays: number
  elapsedMs: number
  plantedAtMs: number
  observedAtMs: number
  nextDayAtMs: number
}

function toEpochMs(value: ClockInstant, label: string): number {
  const epochMs = value instanceof Date ? value.getTime() : typeof value === "number" ? value : Date.parse(value)
  if (!Number.isFinite(epochMs)) throw new RangeError(`Growth Clock received an invalid ${label} instant`)
  return epochMs
}

/** Resolve whole-day age using absolute UTC instants; future planting dates clamp to day zero. */
export function resolveGrowthAgeDays(plantedAt: ClockInstant, observedAt: ClockInstant): number {
  const plantedAtMs = toEpochMs(plantedAt, "plantedAt")
  const observedAtMs = toEpochMs(observedAt, "observedAt")
  return Math.max(0, Math.floor((observedAtMs - plantedAtMs) / GROWTH_DAY_MS))
}

/** Return a replayable snapshot and the next exact 24-hour boundary. */
export function evaluateGrowthClock(plantedAt: ClockInstant, observedAt: ClockInstant): GrowthClockSnapshot {
  const plantedAtMs = toEpochMs(plantedAt, "plantedAt")
  const observedAtMs = toEpochMs(observedAt, "observedAt")
  const elapsedMs = Math.max(0, observedAtMs - plantedAtMs)
  const ageDays = Math.floor(elapsedMs / GROWTH_DAY_MS)
  return { ageDays, elapsedMs, plantedAtMs, observedAtMs, nextDayAtMs: plantedAtMs + (ageDays + 1) * GROWTH_DAY_MS }
}
