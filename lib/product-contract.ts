/**
 * Frozen product contract.
 * Lifecycle stage and plant posture are independent dimensions.
 */

export const SUNFLOWER_VISUAL_STAGES = [
  'germination',
  'emergence',
  'leaf-development',
  'stem-elongation',
  'bud-formation',
  'blooming',
  'seed-development',
  'maturation',
] as const

export type SunflowerVisualStage = (typeof SUNFLOWER_VISUAL_STAGES)[number]

/** Stable six-state product lifecycle; visual keyframes must not create extra Stage_IDs. */
export const SUNFLOWER_LOGICAL_STAGES = [
  'SEED',
  'SPROUTING',
  'GROWING',
  'BUDDING',
  'BLOOMING',
  'MATURATION',
] as const
export type SunflowerLogicalStage = (typeof SUNFLOWER_LOGICAL_STAGES)[number]

/** V2.3 mapping: eight visual milestones are presented through six logical states. */
export const SUNFLOWER_VISUAL_STAGE_TO_LOGICAL: readonly SunflowerLogicalStage[] = [
  'SEED',
  'SPROUTING',
  'GROWING',
  'GROWING',
  'BUDDING',
  'BLOOMING',
  'MATURATION',
  'MATURATION',
]

export const PLANT_POSTURES = ['flourishing', 'poised', 'resting'] as const
export type PlantPosture = (typeof PLANT_POSTURES)[number]

export const DEFAULT_POSTURE: PlantPosture = 'poised'

export const SUNFLOWER_CYCLES = {
  virtual: 35,
  naturalReference: 85,
} as const
