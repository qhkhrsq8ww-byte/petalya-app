import { evaluateGrowth, type GrowthState } from "./growth"
import { evaluateGrowthClock, type ClockInstant, type GrowthClockSnapshot } from "./clock"

export interface PlantEvaluationInput {
  seed: string
  plantedAt: ClockInstant
  observedAt: ClockInstant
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
    growth: evaluateGrowth({ seed: input.seed, ageDays: clock.ageDays }),
  }
}
