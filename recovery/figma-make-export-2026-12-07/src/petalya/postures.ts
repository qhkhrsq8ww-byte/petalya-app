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
  { id: 'flourishing', name: '生机', en: 'Flourishing', line: '身心较为充盈，植物挺拔饱满。', lineEn: 'A fuller, more energetic state; the plant stands upright and full.', breath: 4.6, glow: 0.5, tilt: -1.6, light: 1.2 },
  { id: 'poised', name: '舒展', en: 'Poised', line: '身心相对平稳，植物自然舒展。', lineEn: 'A relatively steady state; the plant rests in a natural, open posture.', breath: 6.6, glow: 0.36, tilt: 0, light: 1 },
  { id: 'resting', name: '静养', en: 'Resting', line: '身心需要休息与恢复，植物安静收拢。', lineEn: 'A time for rest and recovery; the plant settles into a quiet posture.', breath: 9.4, glow: 0.22, tilt: 2.6, light: 0.88 },
]

/** Poised is the everyday state. */
export const DEFAULT_POSTURE: PostureId = 'poised'

export const postureById = (id: PostureId) => POSTURES.find((p) => p.id === id)!
