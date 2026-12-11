import { evaluateGrowth, type GrowthState } from "./growth.ts"
import { evaluateGrowthClock, type ClockInstant, type GrowthClockSnapshot } from "./clock.ts"

export interface PlantEvaluationInput {
  seed: string
  plantedAt: ClockInstant
  observedAt: ClockInstant
  thermalTimeGdd?: number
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
    growth: evaluateGrowth({ seed: input.seed, ageDays: clock.ageDays, thermalTimeGdd: input.thermalTimeGdd }),
  }
}

// Renderer-neutral organ rig API; biological evaluation remains canonical and immutable.
export { evaluatePlantRigPose } from "./rig-pose.ts"
export type { PlantRigPose, PlantRigOrganPose } from "./rig-pose.ts"
