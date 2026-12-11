import { NEUTRAL_PLANT_ENVIRONMENT, type PlantEnvironment } from "./environment.ts"
import type { PlantPosture } from "../../../lib/product-contract.ts"
import { SUNFLOWER_NATURAL_REFERENCE } from "../species/sunflower.ts"

export type SunflowerStage = "germination" | "seedling" | "budding" | "blooming" | "fading"

export interface GrowthInput {
  seed: string
  /** Calendar days after planting in the selected regional reference profile. */
  ageDays: number
  environment?: PlantEnvironment
}

export interface GrowthState {
  ageDays: number
  biologicalAgeDays: number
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

/** One North-Dakota regional reference timeline; not a global natural-life constant. */
export const NATURAL_REFERENCE_DAYS = SUNFLOWER_NATURAL_REFERENCE.totalReferenceDays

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

function stageAt(day: number): SunflowerStage {
  const stages = SUNFLOWER_NATURAL_REFERENCE.referenceDays
  if (day < stages.VE) return "germination"
  if (day < stages.R1) return "seedling"
  if (day < stages.R4) return "budding"
  if (day < stages.R6) return "blooming"
  return "fading"
}

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }

export function evaluateGrowth(input: GrowthInput): GrowthState {
  const requestedAge = Number.isFinite(input.ageDays) ? input.ageDays : 0
  // Age is never accelerated/compressed by symbolic human rhythm inputs.
  const ageDays = Math.max(0, requestedAge)
  const biologicalAge = Math.min(NATURAL_REFERENCE_DAYS, ageDays)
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
  const stages = SUNFLOWER_NATURAL_REFERENCE.referenceDays
  const emergence = smoothstep((biologicalAge - 1) / (stages.VE - 1))
  const vegetative = smoothstep((biologicalAge - stages.VE) / (stages.R1 - stages.VE))
  const bud = smoothstep((biologicalAge - stages.R1) / (stages.R4 - stages.R1))
  const bloom = smoothstep((biologicalAge - stages.R4) / (stages.R6 - stages.R4))
    * (1 - smoothstep((biologicalAge - stages.R6) / (stages.R7 - stages.R6 + 8))) * bloomPotential
  const fading = smoothstep((biologicalAge - stages.R6) / (stages.R9 - stages.R6))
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
  const values = [ageDays, biologicalAge, emergence, vegetative, bud, bloom, fading, light, water, temperature, pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean, variation.stemLean, variation.leafSpread, variation.bloomScale, variation.phyllotaxisPhase, variation.internodeScale, variation.leafShape, variation.rayFloretScale, variation.flowerHue]
  const stateHash = values.map((value) => Number(value.toFixed(5))).join(":")
  return {
    ageDays, biologicalAgeDays: biologicalAge, stage: stageAt(biologicalAge),
    stemHeight: (0.12 + vegetative * 0.78) * emergence,
    emergence,
    leafCount: biologicalAge < stages.V4 ? 0 : Math.min(12, 2 + Math.floor(smoothstep((biologicalAge - stages.V4) / (stages.R4 - stages.V4)) * 10)),
    leafUnfold: vegetative, budScale: bud, flowerOpen: clamp01(bloom), senescence: fading,
    environment: { light, water, temperature }, posture,
    response: { pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean },
    variation, stateHash,
  }
}
