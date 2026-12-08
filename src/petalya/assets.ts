/** Public assets resolved against Vite's base, so deploys under a sub-path still find them. */
export const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`

/** The single formal asset manifest for the sunflower lifecycle, in stage order. */
export const SUNFLOWER_ASSET_FILES = [
  'sunflower-01-germination.png',
  'sunflower-02-emergence.png',
  'sunflower-03-leaves.png',
  'sunflower-04-stem.png',
  'sunflower-05-bud.png',
  'sunflower-06-blooming.png',
  'sunflower-07-seed.png',
  'sunflower-08-maturation.png',
] as const

/** Dedicated living-state paintings for stage 01 Germination. */
export const SUNFLOWER_GERMINATION_POSTURE_FILES = {
  flourishing: 'sunflower-01-flourishing.png',
  poised: 'sunflower-01-germination.png',
  resting: 'sunflower-01-resting.png',
} as const

/** Dedicated living-state paintings for stage 06 Blooming. */
export const SUNFLOWER_BLOOM_POSTURE_FILES = {
  flourishing: 'sunflower-06-flourishing.png',
  poised: 'sunflower-06-blooming.png',
  resting: 'sunflower-06-resting.png',
} as const

/** Dedicated living-state paintings for stage 02 Emergence. */
export const SUNFLOWER_EMERGENCE_POSTURE_FILES = {
  flourishing: 'sunflower-02-flourishing.png',
  poised: 'sunflower-02-emergence.png',
  resting: 'sunflower-02-resting.png',
} as const

/** Dedicated living-state paintings for stage 03 Leaf Development. */
export const SUNFLOWER_LEAVES_POSTURE_FILES = {
  flourishing: 'sunflower-03-flourishing.png',
  poised: 'sunflower-03-leaves.png',
  resting: 'sunflower-03-resting.png',
} as const

/** Dedicated living-state paintings for stage 04 Stem Elongation. */
export const SUNFLOWER_STEM_POSTURE_FILES = {
  flourishing: 'sunflower-04-flourishing.png',
  poised: 'sunflower-04-stem.png',
  resting: 'sunflower-04-resting.png',
} as const

/** Dedicated living-state paintings for stage 05 Bud Formation. */
export const SUNFLOWER_BUD_POSTURE_FILES = {
  flourishing: 'sunflower-05-flourishing.png',
  poised: 'sunflower-05-bud.png',
  resting: 'sunflower-05-resting.png',
} as const

/** Dedicated living-state paintings for stage 07 Seed Development. */
export const SUNFLOWER_SEED_POSTURE_FILES = {
  flourishing: 'sunflower-07-flourishing.png',
  poised: 'sunflower-07-seed.png',
  resting: 'sunflower-07-resting.png',
} as const

/** Dedicated living-state paintings for stage 08 Maturation. */
export const SUNFLOWER_MATURATION_POSTURE_FILES = {
  flourishing: 'sunflower-08-flourishing.png',
  poised: 'sunflower-08-maturation.png',
  resting: 'sunflower-08-resting.png',
} as const
