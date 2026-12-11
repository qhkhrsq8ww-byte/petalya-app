import { evaluateGrowth, type GrowthState, type GrowthTimeScale } from "./growth.ts"
import { evaluateGrowthClock, type ClockInstant, type GrowthClockSnapshot } from "./clock.ts"
import type { SpeciesDefinition } from "../species/definition.ts"
import { SUNFLOWER_SPECIES } from "../species/sunflower.ts"

export interface PlantEvaluationInput {
  seed: string
  plantedAt: ClockInstant
  observedAt: ClockInstant
  species?: SpeciesDefinition
  timeScale?: Exclude<GrowthTimeScale, "lab-fixture">
}

export interface PlantEvaluation {
  clock: GrowthClockSnapshot
  growth: GrowthState
}

/**
 * Reconstruct the canonical plant state from immutable identity + timestamps.
 * No timer, storage, renderer, or mutable session state is involved.
 */
export function evaluatePlantAt(input: PlantEvaluationInput): PlantEvaluation {
  const clock = evaluateGrowthClock(input.plantedAt, input.observedAt)
  return {
    clock,
    growth: evaluateGrowth({ seed: input.seed, ageDays: clock.ageDays, species: input.species ?? SUNFLOWER_SPECIES, timeScale: input.timeScale ?? "virtual-cycle" }),
  }
}
