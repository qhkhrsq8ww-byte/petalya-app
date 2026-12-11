import type { GrowthState } from "./growth.ts"
import { SUNFLOWER_MORPHOLOGY as morphology } from "../species/sunflower.ts"

export interface StemOrgan { height: number; lean: number; emergence: number; internodes: number[]; nodeHeights: number[]; nodeVisibility: number[] }
export interface LeafOrgan {
  id: number
  node: number
  angle: number
  heightRatio: number
  length: number
  petioleLength: number
  widthRatio: number
  droop: number
  turgor: number
  visibility: number
  unfold: number
  senescence: number
}
export interface CotyledonOrgan { id: number; angle: number; length: number; widthRatio: number; visibility: number; senescence: number }
export interface RootAxisOrgan { id: number; length: number; angle: number; radius: number; visibility: number }
export interface RootSystemOrgan { taproot: RootAxisOrgan; laterals: RootAxisOrgan[] }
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
  receptacleScale: number
  bractScale: number
  rayFloretAbscission: number
  discMaturity: number
  anthesisProgress: number
  seedFill: number
  headDroop: number
}
export interface DiscFloretOrgan { id: number; x: number; y: number; radial: number; angle: number; anthesis: number; maturity: number; seedFill: number; visibility: number; sizeVariation: number }
export interface PlantOrganModel { stem: StemOrgan | null; roots: RootSystemOrgan | null; cotyledons: CotyledonOrgan[]; leaves: LeafOrgan[]; flower: FlowerOrgan | null; discFlorets: DiscFloretOrgan[] }

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }
function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

/** Deterministic, renderer-neutral Helianthus annuus organ descriptors. */
export function describePlantOrgans(growth: GrowthState, options: { includeDormant?: boolean } = {}): PlantOrganModel {
  const includeDormant = options.includeDormant ?? false
  const targetStemHeight = (morphology.stem.baseHeight + growth.stemHeight * morphology.stem.growthHeight)
    * (0.2 + 0.8 * growth.emergence) * growth.variation.internodeScale
  // Each internode has its own elongation window. Lower internodes start first;
  // upper internodes follow later, so nodes and attached leaves move with the stem.
  const internodes = Array.from({ length: morphology.stem.internodeCount }, (_, index) => {
    const onset = 3.5 + index * 1.15
    const elongation = smoothstep((growth.biologicalAgeDays - onset) / (13.5 + index * 0.18))
    const weight = 0.88 + 0.12 * Math.sin(((index + 1) / morphology.stem.internodeCount) * Math.PI)
    return targetStemHeight / morphology.stem.internodeCount * weight * elongation
  })
  const internodeTotal = internodes.reduce((sum, length) => sum + length, 0)
  const nodeHeights = internodes.map((_, index) => internodes.slice(0, index + 1).reduce((sum, length) => sum + length, 0))
  const stemData = {
    height: internodeTotal, lean: growth.variation.stemLean + growth.response.postureLean,
    emergence: growth.emergence, internodes, nodeHeights,
    nodeVisibility: Array.from({ length: morphology.leaf.count }, (_, index) => smoothstep((growth.biologicalAgeDays - morphology.leaf.firstNodeAge - index * morphology.leaf.nodeIntervalDays) / morphology.leaf.unfoldDays)),
  }

  const stem = includeDormant || growth.emergence >= 0.04 ? stemData : null

  const rootProgress = smoothstep((growth.biologicalAgeDays - 0.4) / 2.6)
  const rootsData: RootSystemOrgan = {
    taproot: { id: 0, length: 0.04 + 0.62 * smoothstep((growth.biologicalAgeDays - 1) / 22), angle: 0, radius: 0.012, visibility: rootProgress },
    laterals: Array.from({ length: 8 }, (_, index) => {
      const emergenceDay = 3 + index * 2.35
      const visibility = rootProgress * smoothstep((growth.biologicalAgeDays - emergenceDay) / 4.5)
      return {
        id: index + 1,
        length: (0.1 + 0.27 * smoothstep((growth.biologicalAgeDays - 5) / 23)) * (0.78 + 0.22 * Math.sin(index * 1.9)),
        angle: index * Math.PI * (3 - Math.sqrt(5)),
        radius: 0.006 + 0.003 * (1 - index / 8),
        visibility,
      }
    }).filter((root) => includeDormant || root.visibility > 0.001),
  }
  const roots = includeDormant || rootProgress > 0.001 ? rootsData : null

  const cotyledonProgress = smoothstep((growth.biologicalAgeDays - 2.2) / 2.8)
  const cotyledonFade = 1 - smoothstep((growth.biologicalAgeDays - 14) / 8)
  const cotyledonData: CotyledonOrgan[] = [0, 1].map((id) => ({
    id,
    angle: growth.variation.phyllotaxisPhase + id * Math.PI,
    length: 0.13 + 0.08 * smoothstep((growth.biologicalAgeDays - 3) / 5),
    widthRatio: 0.78,
    visibility: cotyledonProgress * cotyledonFade,
    senescence: 1 - cotyledonFade,
  }))
  const cotyledons = includeDormant ? cotyledonData : stem ? cotyledonData.filter((cotyledon) => cotyledon.visibility > 0.001) : []

  const leafData = Array.from({ length: morphology.leaf.count }, (_, index) => {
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
      // Attach the leaf just below its node collar; the terminal flower remains above the final leaf.
      heightRatio: Math.max(0, (nodeHeights[Math.min(node - 1, nodeHeights.length - 1)] - internodes[Math.min(node - 1, internodes.length - 1)] * 0.22) / Math.max(internodeTotal, 0.001)),
      length,
      petioleLength: length * (0.19 + unfold * 0.07),
      widthRatio: (0.42 + 0.08 * growth.variation.leafShape) * (0.9 + unfold * 0.1) * (0.92 + growth.response.leafVigor * 0.08),
      turgor: growth.response.leafTurgor,
      droop: clamp01((morphology.leaf.matureDroop + nodeRatio * 0.18 + (1 - growth.response.leafTurgor) * 0.28 + (0.5 - growth.response.rhythmScore) * 0.12 + growth.senescence * (0.22 + nodeRatio * 0.18)) / 0.8) * 0.8,
      visibility, unfold, senescence: clamp01(growth.senescence * (1.2 - nodeRatio * 0.45)),
    }
  })
  const leaves = includeDormant ? leafData : stem ? leafData.filter((leaf) => leaf.visibility > 0.001) : []

  const budVisibility = smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 7)
  const flowerData = {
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
    receptacleScale: 0.62 + 0.38 * smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 24),
    bractScale: 0.72 + 0.28 * smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 16),
    rayFloretAbscission: smoothstep((growth.senescence - 0.18) / 0.62),
    discMaturity: smoothstep((growth.biologicalAgeDays - 67) / 11),
    anthesisProgress: smoothstep((growth.biologicalAgeDays - 54) / 14),
    seedFill: smoothstep((growth.biologicalAgeDays - 64) / 14),
    headDroop: clamp01(growth.senescence * 0.72 + Math.max(0, -growth.response.rhythmScore + 0.35) * 0.06),
  }
  const flower = includeDormant || budVisibility > 0.001 ? flowerData : null

  const discFlorets: DiscFloretOrgan[] = Array.from({ length: morphology.capitulum.discFlorets }, (_, index) => {
    const radial = Math.sqrt((index + 0.5) / morphology.capitulum.discFlorets)
    const angle = index * Math.PI * (3 - Math.sqrt(5))
    const anthesis = flower ? clamp01((flower.anthesisProgress - (1 - radial) * 0.78) / 0.22) : 0
    const seedFill = (flower?.seedFill ?? 0) * (0.72 + 0.28 * radial)
    return {
      id: index,
      x: Math.cos(angle) * 0.158 * radial,
      y: Math.sin(angle) * 0.158 * radial,
      radial,
      angle,
      anthesis,
      maturity: flower?.discMaturity ?? 0,
      seedFill,
      visibility: (flower?.visibility ?? 0) * (0.015 + anthesis * 0.985),
      sizeVariation: 0.72 + 0.28 * Math.sin(index * 12.9898),
    }
  })

  return { stem, roots, cotyledons, leaves, flower, discFlorets }
}
