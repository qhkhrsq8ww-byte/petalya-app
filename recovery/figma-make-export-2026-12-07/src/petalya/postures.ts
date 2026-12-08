/**
 * The three life postures. They describe how the plant holds itself right now
 * — never a grade, score or warning — and are fully independent of the
 * lifecycle: a posture never moves, reverses or ages a plant.
 *
 * Each posture is felt rather than labelled: how the head and leaves are
 * carried, how warmly the light falls, how quickly the light breathes.
 * Resting is a soft, gathered stillness — never wilting, seeding or decline.
 */
export type PostureId = 'flourishing' | 'poised' | 'resting'

export type Posture = {
  id: PostureId
  name: string
  en: string
  line: string
  lineEn: string
  /** seconds per breath of light */
  breath: number
  /** how high the light swells */
  glow: number
  /** how the plant is carried, degrees (negative lifts toward the light) */
  tilt: number
  /** warmth of the light on the plant (never desaturates) */
  light: number
}

export const POSTURES: Posture[] = [
  { id: 'flourishing', name: '生机', en: 'Flourishing', line: '昂扬、饱满。', lineEn: 'Upright and full of life.', breath: 4.6, glow: 0.5, tilt: -1.6, light: 1.2 },
  { id: 'poised', name: '舒展', en: 'Poised', line: '自然、平和、从容。', lineEn: 'Natural, peaceful and composed.', breath: 6.6, glow: 0.36, tilt: 0, light: 1 },
  { id: 'resting', name: '静养', en: 'Resting', line: '垂叶、收敛。', lineEn: 'Leaves gently lowered, posture gathered in.', breath: 9.4, glow: 0.22, tilt: 2.6, light: 0.88 },
]

/** Poised is the everyday state. */
export const DEFAULT_POSTURE: PostureId = 'poised'

export const postureById = (id: PostureId) => POSTURES.find((p) => p.id === id)!
