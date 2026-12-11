import { NEUTRAL_PLANT_ENVIRONMENT, type PlantEnvironment } from "./environment.ts"
import type { PlantPosture } from "../../../lib/product-contract.ts"
import { SUNFLOWER_NATURAL_REFERENCE } from "../species/sunflower.ts"

export type SunflowerStage = "germination" | "seedling" | "budding" | "blooming" | "fading"
export type PhenologyTimeBasis = "gdd" | "regional-calendar-fallback"

export interface GrowthInput {
  seed: string
  /** Calendar days after planting; used as a regional fallback when GDD is unavailable. */
  ageDays: number
  /** Accumulated growing-degree days from planting, using the sunflower base temperature of 44°F. */
  thermalTimeGdd?: number
  environment?: PlantEnvironment
}

export interface GrowthState {
  ageDays: number
  biologicalAgeDays: number
  thermalTimeGdd: number
  timeBasis: PhenologyTimeBasis
  stage: SunflowerStage
  stemHeight: number
  emergence: number
  leafCount: number
  leafUnfold: number
  budScale: number
  flowerOpen: number
  senescence: number
  environment: PlantEnvironment
  posture: PlantPosture
  response: { pace: number; rhythmScore: number; leafVigor: number; leafTurgor: number; bloomPotential: number; flowerHueShift: number; flowerSaturation: number; floweringDurationDays: number; postureLean: number }
  variation: { stemLean: number; leafSpread: number; bloomScale: number; phyllotaxisPhase: number; internodeScale: number; leafShape: number; rayFloretScale: number; flowerHue: number }
  stateHash: string
}

export const NATURAL_REFERENCE_DAYS = SUNFLOWER_NATURAL_REFERENCE.totalReferenceDays
export const NATURAL_REFERENCE_GDD = SUNFLOWER_NATURAL_REFERENCE.referenceGdd.R9

const referencePoints = [
  { day: 0, gdd: 0 },
  { day: 10, gdd: 206 },
  { day: 20, gdd: 347 },
  { day: 28, gdd: 487 },
  { day: 34, gdd: 627 },
  { day: 38, gdd: 767 },
  { day: 44, gdd: 908 },
  { day: 46, gdd: 1048 },
  { day: 61, gdd: 1188 },
  { day: 67, gdd: 1328 },
  { day: 71, gdd: 1469 },
  { day: 73, gdd: 1609 },
  { day: 77, gdd: 1749 },
  { day: 84, gdd: 1889 },
  { day: 86, gdd: 2030 },
  { day: 104, gdd: 2170 },
  { day: 119, gdd: 2310 },
] as const

function interpolate(value: number, points: readonly { day: number; gdd: number }[], from: "day" | "gdd", to: "day" | "gdd"): number {
  const x = (point: { day: number; gdd: number }) => point[from]
  const y = (point: { day: number; gdd: number }) => point[to]
  if (value <= x(points[0])) return y(points[0])
  for (let index = 1; index < points.length; index += 1) {
    const left = points[index - 1]
    const right = points[index]
    if (value <= x(right)) {
      const progress = (value - x(left)) / Math.max(1, x(right) - x(left))
      return y(left) + (y(right) - y(left)) * progress
    }
  }
  return y(points[points.length - 1])
}

export function calendarDayToGdd(day: number): number {
  return interpolate(Math.max(0, day), referencePoints, "day", "gdd")
}

export function gddToReferenceDay(gdd: number): number {
  return interpolate(Math.max(0, gdd), referencePoints, "gdd", "day")
}

export function hashSeed(seed: string): number {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let next = value
    next = Math.imul(next ^ (next >>> 15), next | 1)
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61)
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296
  }
}

function range(seed: string, key: string, min: number, max: number): number {
  const random = mulberry32(hashSeed(`${seed}:${key}`))
  return min + random() * (max - min)
}

function smoothstep(value: number): number {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function stageAtGdd(gdd: number): SunflowerStage {
  const stages = SUNFLOWER_NATURAL_REFERENCE.referenceGdd
  if (gdd < stages.VE) return "germination"
  if (gdd < stages.R1) return "seedling"
  if (gdd < stages.R4) return "budding"
  if (gdd < stages.R6) return "blooming"
  return "fading"
}

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }

export function evaluateGrowth(input: GrowthInput): GrowthState {
  const requestedAge = Number.isFinite(input.ageDays) ? input.ageDays : 0
  const ageDays = Math.max(0, requestedAge)
  const hasGdd = input.thermalTimeGdd !== undefined && Number.isFinite(input.thermalTimeGdd)
  const thermalTimeGdd = Math.min(NATURAL_REFERENCE_GDD, Math.max(0, hasGdd ? input.thermalTimeGdd as number : calendarDayToGdd(ageDays)))
  const timeBasis: PhenologyTimeBasis = hasGdd ? "gdd" : "regional-calendar-fallback"
  const biologicalAge = Math.min(NATURAL_REFERENCE_DAYS, gddToReferenceDay(thermalTimeGdd))
  const environment = input.environment ?? NEUTRAL_PLANT_ENVIRONMENT
  const light = clamp01(environment.light)
  const water = clamp01(environment.water)
  const temperature = clamp01(environment.temperature)
  const rhythmScore = clamp01(light * 0.4 + water * 0.35 + temperature * 0.25)
  const pace = 1
  const posture: PlantPosture = rhythmScore >= 0.66 ? "flourishing" : rhythmScore <= 0.34 ? "resting" : "poised"
  const leafVigor = Math.max(0.9, Math.min(1.1, 1 + (light - 0.5) * 0.10 + (water - 0.5) * 0.04 + (temperature - 0.5) * 0.03))
  const leafTurgor = Math.max(0.9, Math.min(1.1, 1 + (water - 0.5) * 0.14 + (light - 0.5) * 0.03 + (temperature - 0.5) * 0.03))
  const bloomPotential = Math.max(0.94, Math.min(1.06, 1 + (light - 0.5) * 0.04 + (water - 0.5) * 0.03 + (temperature - 0.5) * 0.02))
  const flowerHueShift = (light - 0.5) * 3 + (water - 0.5) * 1.5 + (temperature - 0.5) * 2
  const flowerSaturation = clamp01(0.9 + (light - 0.5) * 0.08 + (water - 0.5) * 0.04 + (temperature - 0.5) * 0.04)
  const floweringDurationDays = 13
  const postureLean = (0.5 - rhythmScore) * 2
  const stages = SUNFLOWER_NATURAL_REFERENCE.referenceGdd
  const emergence = smoothstep((thermalTimeGdd - stages.VE * 0.15) / (stages.VE * 0.85))
  const vegetative = smoothstep((thermalTimeGdd - stages.VE) / (stages.R1 - stages.VE))
  const bud = smoothstep((thermalTimeGdd - stages.R1) / (stages.R4 - stages.R1))
  const bloom = smoothstep((thermalTimeGdd - stages.R4) / (stages.R6 - stages.R4))
    * (1 - smoothstep((thermalTimeGdd - stages.R6) / (stages.R9 - stages.R6))) * bloomPotential
  const fading = smoothstep((thermalTimeGdd - stages.R6) / (stages.R9 - stages.R6))
  const variation = {
    stemLean: range(input.seed, "stem-lean", -5, 5),
    leafSpread: range(input.seed, "leaf-spread", 0.82, 1.18),
    bloomScale: range(input.seed, "bloom-scale", 0.9, 1.1),
    phyllotaxisPhase: range(input.seed, "phyllotaxis-phase", 0, Math.PI * 2),
    internodeScale: range(input.seed, "internode-scale", 0.92, 1.08),
    leafShape: range(input.seed, "leaf-shape", 0.94, 1.06),
    rayFloretScale: range(input.seed, "ray-floret-scale", 0.94, 1.06),
    flowerHue: range(input.seed, "flower-hue", -4.5, 4.5),
  }
  const values = [ageDays, biologicalAge, thermalTimeGdd, emergence, vegetative, bud, bloom, fading, light, water, temperature, pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean, variation.stemLean, variation.leafSpread, variation.bloomScale, variation.phyllotaxisPhase, variation.internodeScale, variation.leafShape, variation.rayFloretScale, variation.flowerHue]
  const stateHash = values.map((value) => Number(value.toFixed(5))).join(":")
  return {
    ageDays, biologicalAgeDays: biologicalAge, thermalTimeGdd, timeBasis,
    stage: stageAtGdd(thermalTimeGdd),
    stemHeight: (0.12 + vegetative * 0.78) * emergence,
    emergence,
    leafCount: thermalTimeGdd < stages.V4 ? 0 : Math.min(12, 2 + Math.floor(smoothstep((thermalTimeGdd - stages.V4) / (stages.R4 - stages.V4)) * 10)),
    leafUnfold: vegetative, budScale: bud, flowerOpen: clamp01(bloom), senescence: fading,
    environment: { light, water, temperature }, posture,
    response: { pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean },
    variation, stateHash,
  }
}
