import { evaluateGrowth, type GrowthInput, type GrowthState } from "./growth.ts"
import { describePlantOrgans, type PlantOrganModel, type StemOrgan, type RootSystemOrgan, type FlowerOrgan } from "./organs.ts"
import type { PlantEnvironment } from "./environment.ts"
import { SUNFLOWER_NATURAL_REFERENCE } from "../species/sunflower.ts"
import { stemAnchorAt } from "./stem-anchors.ts"
import { mapFlowerVisualChannels, mapLeafVisualChannels, type FlowerVisualChannels, type LeafVisualChannels } from "./visual-rig.ts"

export interface CanonicalPlantInput extends GrowthInput {
  speciesId?: "helianthus-annuus"
}

export interface CanonicalStemSegmentVisual { index: number; length: number; startY: number; endY: number; startX: number; endX: number }

export interface CanonicalLeafVisual {
  organId: number
  anchor: { x: number; y: number; z: number }
  channels: LeafVisualChannels
}

export type CanonicalOrganModel = Omit<PlantOrganModel, "stem" | "roots" | "flower"> & { stem: StemOrgan; roots: RootSystemOrgan; flower: FlowerOrgan }

export interface CanonicalPlantState {
  schemaVersion: 1
  speciesId: "helianthus-annuus"
  seed: string
  referenceProfileId: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1"
  phenologyStatus: "regional-reference-not-universal"
  growth: GrowthState
  keyframe: { index: number; progress: number }
  organs: CanonicalOrganModel
  visualRig: {
    stem: { height: number; lean: number; segments: CanonicalStemSegmentVisual[]; nodeAnchors: Array<{ x: number; y: number; z: number }> } | null
    cotyledonAnchor: { x: number; y: number; z: number } | null
    leaves: CanonicalLeafVisual[]
    flower: FlowerVisualChannels | null
    flowerAnchor: { x: number; y: number; z: number } | null
  }
  stateHash: string
}

function hashCanonicalJson(value: string): string {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16).padStart(8, "0")
}

/**
 * Evaluate biology and renderer-neutral visual channels once.
 * Renderers receive this immutable snapshot and must not recalculate growth.
 * The sunflower phenology uses a regional calendar reference; cultivar and local growing conditions remain variable.
 */
export function evaluateCanonicalPlant(input: CanonicalPlantInput): CanonicalPlantState {
  const growth = evaluateGrowth(input)
  const keyframeStarts: readonly number[] = SUNFLOWER_NATURAL_REFERENCE.keyframeGdd
  let keyframeIndex = 0
  for (let index = 0; index < keyframeStarts.length; index += 1) {
    if (growth.thermalTimeGdd >= keyframeStarts[index]) keyframeIndex = index
  }
  const keyframeStart = keyframeStarts[keyframeIndex] ?? 0
  const keyframeEnd = keyframeStarts[keyframeIndex + 1] ?? SUNFLOWER_NATURAL_REFERENCE.referenceGdd.R9
  const keyframe = {
    index: keyframeIndex,
    progress: Math.max(0, Math.min(1, (growth.thermalTimeGdd - keyframeStart) / Math.max(1, keyframeEnd - keyframeStart))),
  }
  const organs = describePlantOrgans(growth, { includeDormant: true }) as CanonicalOrganModel
  const height = organs.stem?.height ?? (0.35 + growth.stemHeight * 1.35) * (0.2 + 0.8 * growth.emergence)
  const lean = organs.stem?.lean ?? growth.variation.stemLean

  let accumulatedStemHeight = 0
  const stemSegments: CanonicalStemSegmentVisual[] = organs.stem
    ? organs.stem.internodes.map((length, index) => {
        const startY = accumulatedStemHeight
        accumulatedStemHeight += length
        const endY = accumulatedStemHeight
        const startRatio = startY / Math.max(height, 0.001)
        const endRatio = endY / Math.max(height, 0.001)
        return {
          index, length, startY, endY,
          startX: stemAnchorAt(height, lean, startRatio).x,
          endX: stemAnchorAt(height, lean, endRatio).x,
        }
      })
    : []
  const nodeAnchors = organs.stem
    ? organs.stem.nodeHeights.map((nodeHeight) => stemAnchorAt(height, lean, nodeHeight / Math.max(height, 0.001)))
    : []

  const leaves: CanonicalLeafVisual[] = organs.leaves.map((organ) => ({
    organId: organ.id,
    anchor: stemAnchorAt(height, lean, organ.heightRatio),
    channels: mapLeafVisualChannels({
      visibility: organ.visibility,
      unfold: organ.unfold,
      droop: organ.droop,
      turgor: organ.turgor,
      senescence: organ.senescence,
    }),
  }))

  const flower = organs.flower
    ? mapFlowerVisualChannels({
        visibility: organs.flower.visibility,
        budScale: organs.flower.budScale,
        openness: organs.flower.openness,
        bractScale: organs.flower.bractScale,
        rayFloretAbscission: organs.flower.rayFloretAbscission,
        anthesisProgress: organs.flower.anthesisProgress,
        discMaturity: organs.flower.discMaturity,
        seedFill: organs.flower.seedFill,
        headDroop: organs.flower.headDroop,
      })
    : null

  const payload = {
    schemaVersion: 1 as const,
    speciesId: "helianthus-annuus" as const,
    seed: input.seed,
    referenceProfileId: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1" as const,
    phenologyStatus: "regional-reference-not-universal" as const,
    growth,
    keyframe,
    organs,
    visualRig: {
      stem: organs.stem ? { height: organs.stem.height, lean: organs.stem.lean, segments: stemSegments, nodeAnchors } : null,
      cotyledonAnchor: organs.stem ? stemAnchorAt(height, lean, 0.13) : null,
      leaves,
      flower,
      flowerAnchor: organs.flower ? stemAnchorAt(height, lean, 1) : null,
    },
  }
  return { ...payload, stateHash: hashCanonicalJson(JSON.stringify(payload)) }
}

export type { PlantEnvironment }
