import { hashSeed, mulberry32, type GrowthState } from "./growth.ts"
import { SUNFLOWER_SPECIES } from "../species/sunflower.ts"
import type { SpeciesDefinition } from "../species/definition.ts"

export interface StemOrgan { height: number; lean: number; emergence: number; internodes: number[]; nodeHeights: number[]; nodeVisibility: number[] }
export interface LeafOrgan {
  id: number
  node: number
  angle: number
  heightRatio: number
  length: number
  lengthScale: number
  petioleLength: number
  widthRatio: number
  widthScale: number
  bladeCurvature: number
  rotationOffset: number
  droop: number
  visibility: number
  unfold: number
  senescence: number
}
export interface CotyledonOrgan { id: number; angle: number; length: number; widthRatio: number; visibility: number; senescence: number }
export interface RootAxisOrgan { id: number; length: number; angle: number; radius: number; visibility: number }
export interface RootSystemOrgan { taproot: RootAxisOrgan; laterals: RootAxisOrgan[] }
export interface RayFloretOrgan {
  id: number
  angle: number
  lengthScale: number
  widthScale: number
  curvature: number
  openness: number
  hueShift: number
  saturationScale: number
  visibility: number
}
export interface DiscFloretOrgan {
  id: number
  angle: number
  radiusRatio: number
  sizeScale: number
  maturity: number
  visibility: number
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
  rayFlorets: RayFloretOrgan[]
  discFloretCount: number
  discFlorets: DiscFloretOrgan[]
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
export interface PlantOrganModel { stem: StemOrgan | null; roots: RootSystemOrgan | null; cotyledons: CotyledonOrgan[]; leaves: LeafOrgan[]; flower: FlowerOrgan | null }

function clamp01(value: number): number { return Math.max(0, Math.min(1, value)) }
function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

// Per-organ variation is keyed only by the stable plant seed phase + organ ID.
// It therefore stays attached to the same leaf/floret as age and rhythm change.
function instanceRandom(growth: GrowthState, channel: string, index: number): number {
  const key = `${growth.variation.phyllotaxisPhase.toFixed(6)}:${channel}:${index}`
  return mulberry32(hashSeed(key))()
}

/** Deterministic, renderer-neutral Helianthus annuus organ descriptors. */
function describeSunflowerCompatibilityModel(growth: GrowthState, species: SpeciesDefinition<typeof SUNFLOWER_SPECIES.morphology> = SUNFLOWER_SPECIES): PlantOrganModel {
  const morphology = species.morphology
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
  const stem = growth.emergence < 0.04 ? null : {
    height: internodeTotal, lean: growth.variation.stemLean + growth.response.postureLean,
    emergence: growth.emergence, internodes, nodeHeights,
    nodeVisibility: Array.from({ length: morphology.leaf.count }, (_, index) => smoothstep((growth.biologicalAgeDays - morphology.leaf.firstNodeAge - index * morphology.leaf.nodeIntervalDays) / morphology.leaf.unfoldDays)),
  }

  const rootProgress = smoothstep((growth.biologicalAgeDays - 0.4) / 2.6)
  const roots: RootSystemOrgan | null = rootProgress <= 0.001 ? null : {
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
    }).filter((root) => root.visibility > 0.001),
  }

  const cotyledonProgress = smoothstep((growth.biologicalAgeDays - 2.2) / 2.8)
  const cotyledonFade = 1 - smoothstep((growth.biologicalAgeDays - 14) / 8)
  const cotyledons: CotyledonOrgan[] = stem ? [0, 1].map((id) => ({
    id,
    angle: growth.variation.phyllotaxisPhase + id * Math.PI,
    length: 0.13 + 0.08 * smoothstep((growth.biologicalAgeDays - 3) / 5),
    widthRatio: 0.78,
    visibility: cotyledonProgress * cotyledonFade,
    senescence: 1 - cotyledonFade,
  })).filter((cotyledon) => cotyledon.visibility > 0.001) : []

  const leaves = stem ? Array.from({ length: morphology.leaf.count }, (_, index) => {
    const node = index + 1
    const emergenceDay = morphology.leaf.firstNodeAge + index * morphology.leaf.nodeIntervalDays
    const visibility = smoothstep((growth.biologicalAgeDays - emergenceDay) / morphology.leaf.unfoldDays)
    const unfold = smoothstep((growth.biologicalAgeDays - emergenceDay - 0.7) / morphology.leaf.unfoldDays)
    const nodeRatio = node / morphology.leaf.count
    const sizeEnvelope = 0.68 + Math.sin(nodeRatio * Math.PI) * 0.32
    const lengthScale = 0.91 + instanceRandom(growth, "leaf-length", index) * 0.18
    const widthScale = 0.88 + instanceRandom(growth, "leaf-width", index) * 0.24
    const bladeCurvature = clamp01(0.12 + instanceRandom(growth, "leaf-curvature", index) * 0.3 + (1 - growth.response.leafTurgor) * 0.22 + (1 - growth.response.leafVigor) * 0.12) * 0.62
    const rotationOffset = (instanceRandom(growth, "leaf-rotation", index) - 0.5) * 5
    const length = (morphology.leaf.minLength + (morphology.leaf.maxLength - morphology.leaf.minLength) * sizeEnvelope)
      * growth.variation.leafSpread * growth.response.leafVigor * (0.35 + unfold * 0.65) * lengthScale
    const divergence = morphology.phyllotaxis.divergenceDegrees * Math.PI / 180
    const angle = growth.variation.phyllotaxisPhase + index * divergence
      + Math.sin(index * 1.71) * morphology.phyllotaxis.phaseJitterRadians
    return {
      id: index, node, angle,
      // Attach the leaf just below its node collar; the terminal flower remains above the final leaf.
      heightRatio: Math.max(0, (nodeHeights[Math.min(node - 1, nodeHeights.length - 1)] - internodes[Math.min(node - 1, internodes.length - 1)] * 0.22) / Math.max(internodeTotal, 0.001)),
      length, lengthScale,
      petioleLength: length * (0.19 + unfold * 0.07),
      widthRatio: (0.42 + 0.08 * growth.variation.leafShape) * (0.9 + unfold * 0.1) * (0.92 + growth.response.leafVigor * 0.08),
      widthScale, bladeCurvature, rotationOffset,
      droop: clamp01((morphology.leaf.matureDroop + nodeRatio * 0.18 + (1 - growth.response.leafTurgor) * 0.28 + (0.5 - growth.response.rhythmScore) * 0.12 + growth.senescence * (0.22 + nodeRatio * 0.18)) / 0.8) * 0.8,
      visibility, unfold, senescence: clamp01(growth.senescence * (1.2 - nodeRatio * 0.45)),
    }
  }).filter((leaf) => leaf.visibility > 0.001) : []

  const budVisibility = smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 7)
  const rayFloretAbscission = smoothstep((growth.senescence - 0.18) / 0.62)
  const rayFlorets: RayFloretOrgan[] = Array.from({ length: morphology.capitulum.rayFlorets }, (_, id) => {
    const r0 = instanceRandom(growth, "ray-length", id)
    const r1 = instanceRandom(growth, "ray-width", id)
    const r2 = instanceRandom(growth, "ray-curve", id)
    const r3 = instanceRandom(growth, "ray-angle", id)
    const angle = (id / morphology.capitulum.rayFlorets) * Math.PI * 2 + (r3 - 0.5) * 0.045
    return {
      id, angle,
      lengthScale: 0.88 + r0 * 0.24,
      widthScale: 0.84 + r1 * 0.32,
      curvature: 0.12 + r2 * 0.34,
      openness: growth.flowerOpen * (0.94 + instanceRandom(growth, "ray-open", id) * 0.06),
      hueShift: (instanceRandom(growth, "ray-hue", id) - 0.5) * 5,
      saturationScale: 0.92 + instanceRandom(growth, "ray-saturation", id) * 0.16,
      visibility: budVisibility * (1 - rayFloretAbscission),
    }
  })
  const discFlorets: DiscFloretOrgan[] = Array.from({ length: morphology.capitulum.discFlorets }, (_, id) => {
    const r = instanceRandom(growth, "disc-size", id)
    const phase = instanceRandom(growth, "disc-phase", id)
    const onset = 65 + phase * 4
    return {
      id,
      angle: id * 2.399963229728653 + (phase - 0.5) * 0.025,
      radiusRatio: Math.sqrt((id + 0.5) / morphology.capitulum.discFlorets),
      sizeScale: 0.82 + r * 0.36,
      maturity: smoothstep((growth.biologicalAgeDays - onset) / (8 + phase * 2)),
      visibility: budVisibility,
    }
  })
  const flower = budVisibility <= 0.001 ? null : {
    visibility: budVisibility,
    budScale: growth.budScale,
    openness: growth.flowerOpen,
    scale: growth.variation.bloomScale * growth.response.bloomPotential,
    senescence: growth.senescence,
    heightRatio: 1,
    rayFloretCount: morphology.capitulum.rayFlorets,
    rayFloretScale: growth.variation.rayFloretScale,
    rayFlorets,
    discFlorets,
    colorHue: 43 + growth.variation.flowerHue + growth.response.flowerHueShift,
    colorSaturation: growth.response.flowerSaturation,
    discFloretCount: morphology.capitulum.discFlorets,
    receptacleScale: 0.62 + 0.38 * smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 24),
    bractScale: 0.72 + 0.28 * smoothstep((growth.biologicalAgeDays - morphology.capitulum.initiationDay) / 16),
    rayFloretAbscission,
    discMaturity: smoothstep((growth.biologicalAgeDays - 67) / 11),
    anthesisProgress: smoothstep((growth.biologicalAgeDays - 54) / 14),
    seedFill: smoothstep((growth.biologicalAgeDays - 64) / 14),
    headDroop: clamp01(growth.senescence * 0.72 + Math.max(0, -growth.response.rhythmScore + 0.35) * 0.06),
  }
  return { stem, roots, cotyledons, leaves, flower }
}


/**
 * Organ archetype composition layer.
 *
 * The first migration keeps the proven sunflower organ math behind a shared
 * compatibility adapter. Species now select organ builders by stable IDs;
 * each builder owns one organ family in the returned model. The adapter is
 * intentionally isolated so each family can be extracted without changing
 * the public API or destabilizing existing render output.
 */
export interface OrganArchetypeContext {
  growth: GrowthState
  species: SpeciesDefinition<typeof SUNFLOWER_SPECIES.morphology>
  /** Lazily computes the legacy sunflower-compatible descriptor once. */
  compatibilityModel: () => PlantOrganModel
}

export type OrganArchetypeBuilder = (context: OrganArchetypeContext) => Partial<PlantOrganModel>

export class OrganArchetypeRegistry {
  private readonly builders = new Map<string, OrganArchetypeBuilder>()

  register(id: string, builder: OrganArchetypeBuilder): this {
    if (!id.trim()) throw new Error("Organ archetype ID must not be empty")
    if (this.builders.has(id)) throw new Error(`Organ archetype already registered: ${id}`)
    this.builders.set(id, builder)
    return this
  }

  has(id: string): boolean {
    return this.builders.has(id)
  }

  build(species: SpeciesDefinition<typeof SUNFLOWER_SPECIES.morphology>, context: OrganArchetypeContext): PlantOrganModel {
    const result: PlantOrganModel = { stem: null, roots: null, cotyledons: [], leaves: [], flower: null }
    for (const id of species.organArchetypes) {
      const builder = this.builders.get(id)
      if (!builder) throw new Error(`Unknown organ archetype "${id}" for species "${species.id}"`)
      Object.assign(result, builder(context))
    }
    return result
  }
}

/** Registry entries are deliberately small organ-family adapters in phase 1. */
export const ORGAN_ARCHETYPE_REGISTRY = new OrganArchetypeRegistry()
  .register("herbaceous-stem", (context) => ({ stem: context.compatibilityModel().stem }))
  .register("alternate-leaves", (context) => {
    const model = context.compatibilityModel()
    return { leaves: model.leaves, cotyledons: model.cotyledons }
  })
  .register("taproot-system", (context) => ({ roots: context.compatibilityModel().roots }))
  .register("capitulum", (context) => ({ flower: context.compatibilityModel().flower }))

/**
 * Describe organs by the archetypes declared by the species definition.
 * Compatibility geometry is computed at most once per evaluation.
 */
export function describePlantOrgans(growth: GrowthState, species: SpeciesDefinition<typeof SUNFLOWER_SPECIES.morphology> = SUNFLOWER_SPECIES): PlantOrganModel {
  let cached: PlantOrganModel | undefined
  const context: OrganArchetypeContext = {
    growth,
    species,
    compatibilityModel: () => {
      if (!cached) cached = describeSunflowerCompatibilityModel(growth, species)
      return cached
    },
  }
  return ORGAN_ARCHETYPE_REGISTRY.build(species, context)
}
