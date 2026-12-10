import type { GrowthState } from "./growth.ts"

export interface StemOrgan { height: number; lean: number; emergence: number }
export interface LeafOrgan { id: number; angle: number; heightRatio: number; length: number; droop: number; senescence: number }
export interface FlowerOrgan { visibility: number; openness: number; scale: number; senescence: number; heightRatio: number }
export interface PlantOrganModel { stem: StemOrgan | null; leaves: LeafOrgan[]; flower: FlowerOrgan | null }

/**
 * Convert canonical biological state into deterministic organ parameters.
 * This module is renderer-agnostic: no Three.js, React, animation, or wall clock.
 */
export function describePlantOrgans(growth: GrowthState): PlantOrganModel {
  const height = (0.35 + growth.stemHeight * 1.35) * (0.2 + 0.8 * growth.emergence)
  const stem = growth.emergence < 0.04 ? null : { height, lean: growth.variation.stemLean, emergence: growth.emergence }
  const leaves = stem ? Array.from({ length: growth.leafCount }, (_, index) => {
    const vertical = (index + 1) / (growth.leafCount + 1)
    return {
      id: index,
      angle: index * Math.PI + (index % 2 === 0 ? -0.12 : 0.12),
      heightRatio: 0.12 + vertical * 0.68,
      length: (0.26 + Math.sin(vertical * Math.PI) * 0.24) * growth.variation.leafSpread * (0.42 + growth.leafUnfold * 0.58) * (1 - growth.senescence * 0.12),
      droop: 0.12 + vertical * 0.34 + growth.senescence * (0.22 + vertical * 0.18),
      senescence: growth.senescence,
    }
  }) : []
  const flower = growth.budScale <= 0.02 ? null : {
    visibility: growth.budScale,
    openness: growth.stage === "fading" ? 0.72 + growth.flowerOpen * 0.28 : growth.flowerOpen,
    scale: growth.variation.bloomScale,
    senescence: growth.senescence,
    heightRatio: 1,
  }
  return { stem, leaves, flower }
}
