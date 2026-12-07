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

export const PLANT_POSTURES = ['flourishing', 'poised', 'resting'] as const
export type PlantPosture = (typeof PLANT_POSTURES)[number]

export const DEFAULT_POSTURE: PlantPosture = 'poised'

export const SUNFLOWER_CYCLES = {
  virtual: 35,
  naturalReference: 85,
} as const
