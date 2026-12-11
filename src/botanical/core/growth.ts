export type LabStage = "germination" | "seedling" | "budding" | "blooming" | "fading"

import { NEUTRAL_PLANT_ENVIRONMENT, type PlantEnvironment } from "./environment.ts"
import type { PlantPosture } from "../../../lib/product-contract.ts"
import { SUNFLOWER_SPECIES } from "../species/sunflower.ts"
import type { SpeciesDefinition, SpeciesStageDefinition } from "../species/definition.ts"

export type GrowthTimeScale = "lab-fixture" | "virtual-cycle" | "natural-reference"

export interface GrowthInput {
  seed: string
  ageDays: number
  environment?: PlantEnvironment
  species?: SpeciesDefinition
  timeScale?: GrowthTimeScale
}

export interface GrowthState {
  speciesId: string
  configVersion: string
  timeScale: GrowthTimeScale
  ageDays: number
  biologicalAgeDays: number
  stage: string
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
  variation: { devRate: number; stemLean: number; leafSpread: number; bloomScale: number; phyllotaxisPhase: number; internodeScale: number; leafShape: number; rayFloretScale: number; flowerHue: number }
  stateHash: string
}

// This 80-day profile is an isolated Growth Lab test fixture, not the approved Garden clock.
export const LAB_LIFECYCLE_DAYS = SUNFLOWER_SPECIES.lifecycle.labFixtureDays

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

function stageAt(day: number, stages: readonly SpeciesStageDefinition[]): string {
  const index = stages.findIndex((stage, i) => day >= stage.startDay && (day < stage.endDay || (i === stages.length - 1 && day <= stage.endDay)))
  const selected = index >= 0 ? stages[index] : stages[stages.length - 1]
  return selected?.id ?? "germination"
}

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }

export function evaluateGrowth(input: GrowthInput): GrowthState {
  const requestedAge = Number.isFinite(input.ageDays) ? input.ageDays : 0
  const species = input.species ?? SUNFLOWER_SPECIES
  const timeScale = input.timeScale ?? "lab-fixture"
  const configuredCycleDays = timeScale === "virtual-cycle" ? species.lifecycle.virtualCycleDays : timeScale === "natural-reference" ? species.lifecycle.naturalReferenceDays : species.lifecycle.labFixtureDays
  const cycleDays = configuredCycleDays ?? species.lifecycle.labFixtureDays
  const ageDays = Math.max(0, timeScale === "lab-fixture" ? Math.min(cycleDays, requestedAge) : requestedAge)
  const curveAgeDays = ageDays / cycleDays * species.lifecycle.labFixtureDays
  const environment = input.environment ?? NEUTRAL_PLANT_ENVIRONMENT
  const light = clamp01(environment.light)
  const water = clamp01(environment.water)
  const temperature = clamp01(environment.temperature)

  // Long-term rhythm summaries gently influence pace/posture and bounded phenotype/phenology.
  const rhythmScore = clamp01(light * 0.4 + water * 0.35 + temperature * 0.25)
  const pace = 0.92 + rhythmScore * 0.16
  const posture: PlantPosture = rhythmScore >= 0.66 ? "flourishing" : rhythmScore <= 0.34 ? "resting" : "poised"
  const leafVigor = Math.max(0.82, Math.min(1.18, 1 + (light - 0.5) * 0.14 + (water - 0.5) * 0.06 + (temperature - 0.5) * 0.04))
  const leafTurgor = Math.max(0.82, Math.min(1.18, 1 + (water - 0.5) * 0.22 + (light - 0.5) * 0.05 + (temperature - 0.5) * 0.05))
  const bloomPotential = Math.max(0.82, Math.min(1.18, 1 + (light - 0.5) * 0.10 + (water - 0.5) * 0.08 + (temperature - 0.5) * 0.06))
  const flowerHueShift = (light - 0.5) * 7 + (water - 0.5) * 3 + (temperature - 0.5) * 5
  const flowerSaturation = clamp01(0.82 + (light - 0.5) * 0.16 + (water - 0.5) * 0.08 + (temperature - 0.5) * 0.08)
  const floweringDurationDays = 20 + (light - 0.5) * 1 + (water - 0.5) * 2.5 + (temperature - 0.5) * 1.5
  const postureLean = (0.5 - rhythmScore) * 3
  const fadingStart = species.phenology.fadeStartDay + (floweringDurationDays - 20)
  const devRate = range(input.seed, "dev-rate", 0.92, 1.08)
  const biologicalAge = Math.min(species.lifecycle.labFixtureDays, curveAgeDays * pace * devRate)
  const emergence = smoothstep((biologicalAge - species.phenology.emergenceStartDay) / species.phenology.emergenceDurationDays)
  const vegetative = smoothstep((biologicalAge - species.phenology.vegetativeStartDay) / species.phenology.vegetativeDurationDays)
  const bud = smoothstep((biologicalAge - species.phenology.budStartDay) / species.phenology.budDurationDays)

  const bloom = clamp01(smoothstep((biologicalAge - (species.phenology.bloomStartDay - (temperature - 0.5) * 2)) / species.phenology.bloomDurationDays) * (1 - smoothstep((biologicalAge - fadingStart) / species.phenology.fadeDurationDays)) * bloomPotential)
  const fading = smoothstep((biologicalAge - (fadingStart - species.phenology.senescenceStartOffsetDays)) / species.phenology.senescenceDurationDays)
  const variation = {
    devRate,
    stemLean: range(input.seed, "stem-lean", -5, 5),
    leafSpread: range(input.seed, "leaf-spread", 0.82, 1.18),
    bloomScale: range(input.seed, "bloom-scale", 0.9, 1.1),
    phyllotaxisPhase: range(input.seed, "phyllotaxis-phase", 0, Math.PI * 2),
    internodeScale: range(input.seed, "internode-scale", 0.92, 1.08),
    leafShape: range(input.seed, "leaf-shape", 0.94, 1.06),
    rayFloretScale: range(input.seed, "ray-floret-scale", 0.94, 1.06),
    flowerHue: range(input.seed, "flower-hue", -4.5, 4.5),
  }
  const values = [ageDays, curveAgeDays, biologicalAge, emergence, vegetative, bud, bloom, fading, light, water, temperature, pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean, variation.devRate, variation.stemLean, variation.leafSpread, variation.bloomScale, variation.phyllotaxisPhase, variation.internodeScale, variation.leafShape, variation.rayFloretScale, variation.flowerHue]
  const stateHash = `${species.id}:${species.version}:${timeScale}:${values.map((value) => Number(value.toFixed(5))).join(":")}`
  return {
    speciesId: species.id,
    configVersion: species.version,
    timeScale,
    ageDays,
    biologicalAgeDays: biologicalAge,
    stage: stageAt(biologicalAge, species.stages),
    stemHeight: (0.12 + vegetative * 0.78) * emergence,
    emergence,
    leafCount: biologicalAge < species.phenology.leafCountStartDay ? 0 : Math.min(species.phenology.leafCountMax, species.phenology.leafCountBase + Math.floor(vegetative * (species.phenology.leafCountMax - species.phenology.leafCountBase))),
    leafUnfold: vegetative,
    budScale: bud,
    flowerOpen: bloom,
    senescence: fading,
    environment: { light, water, temperature },
    posture,
    response: { pace, rhythmScore, leafVigor, leafTurgor, bloomPotential, flowerHueShift, flowerSaturation, floweringDurationDays, postureLean },
    variation,
    stateHash,
  }
}
