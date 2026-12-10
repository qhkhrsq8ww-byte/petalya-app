export type LabStage = "germination" | "seedling" | "budding" | "blooming" | "fading"

import { NEUTRAL_PLANT_ENVIRONMENT, type PlantEnvironment } from "./environment.ts"

export interface GrowthInput {
  seed: string
  ageDays: number
  environment?: PlantEnvironment
}

export interface GrowthState {
  ageDays: number
  stage: LabStage
  stemHeight: number
  emergence: number
  leafCount: number
  leafUnfold: number
  budScale: number
  flowerOpen: number
  senescence: number
  environment: PlantEnvironment
  response: { shadeStretch: number; turgor: number; bloomPotential: number; pace: number; stress: number }
  variation: { stemLean: number; leafSpread: number; bloomScale: number; phyllotaxisPhase: number; internodeScale: number; leafShape: number; rayFloretScale: number; flowerHue: number }
  stateHash: string
}

// This 80-day profile is an isolated Growth Lab test fixture, not the approved Garden clock.
export const LAB_LIFECYCLE_DAYS = 80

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

function stageAt(day: number): LabStage {
  if (day < 7) return "germination"
  if (day < 26) return "seedling"
  if (day < 56) return "budding"
  if (day < 76) return "blooming"
  return "fading"
}

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }

export function evaluateGrowth(input: GrowthInput): GrowthState {
  const requestedAge = Number.isFinite(input.ageDays) ? input.ageDays : 0
  const ageDays = Math.max(0, Math.min(LAB_LIFECYCLE_DAYS, requestedAge))
  const environment = input.environment ?? NEUTRAL_PLANT_ENVIRONMENT
  const light = clamp01(environment.light)
  const water = clamp01(environment.water)
  const temperature = clamp01(environment.temperature)

  // Temperature-like rhythm changes pace gently; extreme values create bounded stress.
  const pace = 0.92 + temperature * 0.16
  const biologicalAge = Math.min(LAB_LIFECYCLE_DAYS, ageDays * pace)
  const emergence = smoothstep((biologicalAge - 1) / 4)
  const vegetative = smoothstep((biologicalAge - 3) / 38)
  const bud = smoothstep((biologicalAge - 29) / 27)
  const waterStress = Math.max(0, (0.5 - water) * 2)
  const thermalStress = Math.max(0, Math.abs(temperature - 0.5) - 0.32) * 1.8
  const stress = clamp01(waterStress * 0.55 + thermalStress * 0.45)
  const bloom = smoothstep((biologicalAge - 54) / 12) * (1 - smoothstep((biologicalAge - (77 - stress * 5)) / 5))
  const fading = smoothstep((biologicalAge - (76 - stress * 7)) / 4)
  const shadeStretch = (1 - light) * 0.22
  const turgor = 0.78 + water * 0.22
  const bloomPotential = 0.78 + light * 0.22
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
  const values = [ageDays, emergence, vegetative, bud, bloom, fading, light, water, temperature, pace, stress, variation.stemLean, variation.leafSpread, variation.bloomScale, variation.phyllotaxisPhase, variation.internodeScale, variation.leafShape, variation.rayFloretScale, variation.flowerHue]
  const stateHash = values.map((value) => Number(value.toFixed(5))).join(":")
  return {
    ageDays,
    stage: stageAt(biologicalAge),
    stemHeight: (0.12 + vegetative * 0.78 + shadeStretch * vegetative) * emergence,
    emergence,
    leafCount: biologicalAge < 9 ? 0 : Math.min(12, 2 + Math.floor(vegetative * 10)),
    leafUnfold: vegetative,
    budScale: bud,
    flowerOpen: bloom,
    senescence: fading,
    environment: { light, water, temperature },
    response: { shadeStretch, turgor, bloomPotential, pace, stress },
    variation,
    stateHash,
  }
}
