import type { Text } from './i18n'

/**
 * V1.2 frozen rules, expressed as time. Every timed state in the app is
 * derived from these numbers and the moment a seed was sown — nothing is
 * stored as "stage", so health data can never move a plant through its life.
 */
export type Mode = 'virtual' | 'natural'

export const MIN = 60_000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR

/** first 24h after sowing: the seed may be taken back and chosen again */
export const HESITATION = 24 * HOUR
/** a share that arrives with no free place waits on the porch this long */
export const PORCH = 72 * HOUR
/** a friend's plant that has completed stays, still, on the receiver's window */
export const CURTAIN = 48 * HOUR
/** the first two planting places are free forever */
export const FREE_SLOTS = 2
/** illustrative price for each place from the third on — one-off, permanent */
export const SLOT_PRICE: Text = { zh: '¥12', en: '$1.99' }

/** Sunflower only (V1.2). Other species keep their own cycles when they open. */
export const CYCLE_DAYS: Record<Mode, number> = { virtual: 35, natural: 85 }

/**
 * Where each of the sunflower's eight stages begins, as a share of its life.
 * Virtual (35 days) passes quickly through germination, early growth and
 * seeding, and lingers in bloom. Natural (85 days) follows a real sunflower:
 *   germination ~5d · emergence ~7d · leaves ~12d · stem ~15d ·
 *   bud ~16d · bloom ~13d · seed ~11d · maturation ~6d
 */
export const BOUNDS: Record<Mode, number[]> = {
  virtual: [0, 0.03, 0.07, 0.13, 0.21, 0.3, 0.8, 0.92],
  natural: [0, 0.06, 0.14, 0.29, 0.47, 0.65, 0.8, 0.93],
}

export type Sown = { sownAt: number; mode: Mode }

export const lifespan = (g: Sown) => CYCLE_DAYS[g.mode] * DAY
export const completedAt = (g: Sown) => g.sownAt + lifespan(g)
export const progressOf = (g: Sown, now: number) => Math.min(1, Math.max(0, (now - g.sownAt) / lifespan(g)))
export const isComplete = (g: Sown, now: number) => now >= completedAt(g)

export function stageOf(g: Sown, now: number) {
  const p = progressOf(g, now)
  let i = 0
  BOUNDS[g.mode].forEach((b, k) => {
    if (p >= b) i = k
  })
  return i
}

export const stageStart = (g: Sown, i: number) => g.sownAt + BOUNDS[g.mode][i] * lifespan(g)

/** Where a plant is inside its current stage: 0 at the stage's first moment, 1 at its last. */
export type Growth = { stage: number; t: number; days: number }

export function growthOf(g: Sown, now: number): Growth {
  const stage = stageOf(g, now)
  const b = BOUNDS[g.mode]
  const start = b[stage]
  const end = b[stage + 1] ?? 1
  const t = Math.min(1, Math.max(0, (progressOf(g, now) - start) / (end - start)))
  return { stage, t, days: (end - start) * CYCLE_DAYS[g.mode] }
}

export function dayOf(g: Sown, now: number) {
  const end = Math.min(now, completedAt(g))
  return Math.min(CYCLE_DAYS[g.mode], Math.floor((end - g.sownAt) / DAY) + 1)
}

export const hesitationLeft = (g: Sown, now: number) => Math.max(0, g.sownAt + HESITATION - now)

/** Day on which a stage begins and ends (1-based, inclusive), for a mode. */
export function stageDays(mode: Mode, i: number) {
  const n = CYCLE_DAYS[mode]
  const b = BOUNDS[mode]
  const start = Math.floor(b[i] * n) + 1
  const end = i + 1 < b.length ? Math.floor(b[i + 1] * n) : n
  return { start, end: Math.max(start, end) }
}

/**
 * How an artwork is held. Growth inside and between stages is carried by
 * keyframe artwork and a one-day crossfade (see `frameFor`); the picture is
 * never revealed or faded to fake growth. Only a finished life or a closed
 * window holds it still.
 */
export type Look = { reveal: number; fade: number; bow: number; still: boolean }

export function lookOf(complete: boolean, frozen = false): Look {
  return { reveal: 1, fade: frozen ? 0.55 : 0, bow: 0, still: complete || frozen }
}

/** "23 小时 12 分" — remaining time, said plainly. */
export function leftText(ms: number): Text {
  const h = Math.floor(ms / HOUR)
  const m = Math.floor((ms % HOUR) / MIN)
  if (h >= 1) return { zh: `${h} 小时${m ? ` ${m} 分` : ''}`, en: `${h}h${m ? ` ${m}m` : ''}` }
  const mm = Math.max(1, m)
  return { zh: `${mm} 分钟`, en: `${mm} min` }
}

/** "还有约十一日" — the remaining life, in days. */
export function daysLeftText(ms: number): Text {
  const d = Math.ceil(ms / DAY)
  if (ms <= 0) return { zh: '已自然完成', en: 'Completed' }
  return { zh: `还有约 ${d} 日`, en: `About ${d} day${d > 1 ? 's' : ''} left` }
}
