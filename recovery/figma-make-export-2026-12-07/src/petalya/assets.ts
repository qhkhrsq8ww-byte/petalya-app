/** Public assets resolved against Vite's base, so deploys under a sub-path still find them. */
export const asset = (file: string) => `/api/petalya-assets/${encodeURIComponent(file)}`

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
