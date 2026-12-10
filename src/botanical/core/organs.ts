import type { GrowthState } from "./growth.ts"
import { SUNFLOWER_MORPHOLOGY as morphology } from "../species/sunflower.ts"

export interface StemOrgan { height: number; lean: number; emergence: number; internodes: number[] }
export interface LeafOrgan {
  id: number
  node: number
  angle: number
  heightRatio: number
  length: number
  widthRatio: number
  droop: number
  visibility: number
  unfold: number
  senescence: number
}
export interface FlowerOrgan {
  visibility: number
  budScale: number
  openness: number
  scale: number
  senescence: number
  heightRatio: number
  rayFloretCount: number
  rayFloretScale: number
  discFloretCount: number
  colorHue: number
  colorSaturation: number
}
export interface PlantOrganModel { stem: StemOrgan | null; leaves: LeafOrgan[]; flower: FlowerOrgan | null }

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }
function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

/** Deterministic, renderer-neutral Helianthus annuus organ descriptors. */
export function describePlantOrgans(growth: GrowthState): PlantOrganModel {
  const height = (morphology.stem.baseHeight + growth.stemHeight * morphology.stem.growthHeight)
    * (0.2 + 0.8 * growth.emergence) * growth.variation.internodeScale
  const internodes = Array.from({ length: morphology.stem.internodeCount }, (_, index) => {
    const t = (index + 1) / morphology.stem.internodeCount
    return height * (0.055 + 0.035 * Math.sin(t * Math.PI)) * (0.92 + 0.08 * growth.variation.internodeScale)
  })
  const stem = growth.emergence < 0.04 ? null : {
    height, lean: growth.variation.stemLean + growth.response.postureLean, emergence: growth.emergence, internodes,
  }

  const leaves = stem ? Array.from({ length: morphology.leaf.count }, (_, index) => {
    const node = index + 1
    const emergenceDay = morphology.leaf.firstNodeAge + index * morphology.leaf.nodeIntervalDays
    const visibility = smoothstep((growth.biologicalAgeDays - emergenceDay) / morphology.leaf.unfoldDays)
    const unfold = smoothstep((growth.biologicalAgeDays - emergenceDay - 0.7) / morphology.leaf.unfoldDays)
    const nodeRatio = node / morphology.leaf.count
    const sizeEnvelope = 0.68 + Math.sin(nodeRatio * Math.PI) * 0.32
    const length = (morphology.leaf.minLength + (morphology.leaf.maxLength - morphology.leaf.minLength) * sizeEnvelope)
      * growth.variation.leafSpread * growth.response.leafVigor * (0.35 + unfold * 0.65)
    const divergence = morphology.phyllotaxis.divergenceDegrees * Math.PI / 180
    const angle = growth.variation.phyllotaxisPhase + index * divergence
      + Math.sin(index * 1.71) * morphology.phyllotaxis.phaseJitterRadians
    return {
      id: index, node, angle,
      heightRatio: 0.08 + nodeRatio * 0.78,
      length,
      widthRatio: (0.42 + 0.08 * growth.variation.leafShape) * (0.9 + unfold * 0.1) * (0.92 + growth.response.leafVigor * 0.08),
      droop: clamp01((morphology.leaf.matureDroop + nodeRatio * 0.18 + (1 - growth.response.leafTurgor) * 0.28 + (0.5 - growth.response.rhythmScore) * 0.12 + growth.senescence * (0.22 + nodeRatio * 0.18)) / 0.8) * 0.8,
      visibility, unfold, senescence: growth.senescence,
    }
  }).filter((leaf) => leaf.visibility > 0.001) : []

  const budVisibility = smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 7)
  const flower = budVisibility <= 0.001 ? null : {
    visibility: budVisibility,
    budScale: growth.budScale,
    openness: growth.flowerOpen,
    scale: growth.variation.bloomScale * growth.response.bloomPotential,
    senescence: growth.senescence,
    heightRatio: 1,
    rayFloretCount: morphology.capitulum.rayFlorets,
    rayFloretScale: growth.variation.rayFloretScale,
    colorHue: 43 + growth.variation.flowerHue + growth.response.flowerHueShift,
    colorSaturation: growth.response.flowerSaturation,
    discFloretCount: morphology.capitulum.discFlorets,
  }
  return { stem, leaves, flower }
}
