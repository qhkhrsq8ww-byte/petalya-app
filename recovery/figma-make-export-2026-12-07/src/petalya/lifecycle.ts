import type { Text } from './i18n'

/**
 * Single natural-reference sunflower lifecycle. There is no accelerated virtual mode.
 * Calendar-day boundaries are a North Dakota regional example, not a global constant.
 */
export const MIN = 60_000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR
export const CYCLE_DAYS = 119
export const NATURAL_REFERENCE_STAGE_DAYS = [0, 10, 20, 28, 46, 71, 86, 104] as const
export const VISUAL_STAGE_BOUNDS = NATURAL_REFERENCE_STAGE_DAYS.map((day) => day / CYCLE_DAYS)
export const BOUNDS = VISUAL_STAGE_BOUNDS

export const HESITATION = 24 * HOUR
export const PORCH = 7 * DAY
export const FREE_SLOTS = 2
export const SLOT_PRICE: Text = { zh: '¥12', en: '$1.99' }

export type Sown = { sownAt: number }
export const lifespan = (_g: Sown) => CYCLE_DAYS * DAY
export const completedAt = (g: Sown) => g.sownAt + lifespan(g)
export const progressOf = (g: Sown, now: number) => Math.min(1, Math.max(0, (now - g.sownAt) / lifespan(g)))
export const isComplete = (g: Sown, now: number) => now >= completedAt(g)

export function visualStageOf(g: Sown, now: number) {
  const progress = progressOf(g, now)
  let index = 0
  VISUAL_STAGE_BOUNDS.forEach((boundary, candidate) => {
    if (progress >= boundary) index = candidate
  })
  return index
}

export const LOGICAL_STAGE_IDS = ['SEED', 'SPROUTING', 'GROWING', 'BUDDING', 'BLOOMING', 'MATURATION'] as const
export type LogicalStageId = (typeof LOGICAL_STAGE_IDS)[number]
export const SUNFLOWER_VISUAL_STAGE_TO_LOGICAL: readonly LogicalStageId[] = [
  'SEED', 'SPROUTING', 'GROWING', 'GROWING', 'BUDDING', 'BLOOMING', 'MATURATION', 'MATURATION',
]

export function logicalStageOf(g: Sown, now: number): LogicalStageId {
  const logicalStage = SUNFLOWER_VISUAL_STAGE_TO_LOGICAL[visualStageOf(g, now)]
  if (!logicalStage) throw new Error('Sunflower visual-stage mapping is incomplete')
  return logicalStage
}

/** @deprecated Use visualStageOf; the returned number is a visual milestone index. */
export const stageOf = visualStageOf
export const visualStageStart = (g: Sown, index: number) => g.sownAt + VISUAL_STAGE_BOUNDS[index] * lifespan(g)
/** @deprecated Use visualStageStart. */
export const stageStart = visualStageStart

export function dayOf(g: Sown, now: number) {
  const end = Math.min(now, completedAt(g))
  return Math.min(CYCLE_DAYS, Math.floor((end - g.sownAt) / DAY) + 1)
}

export const hesitationLeft = (g: Sown, now: number) => Math.max(0, g.sownAt + HESITATION - now)
export function visualStageDays(index: number) {
  const start = Math.floor(VISUAL_STAGE_BOUNDS[index] * CYCLE_DAYS) + 1
  const end = index + 1 < VISUAL_STAGE_BOUNDS.length ? Math.floor(VISUAL_STAGE_BOUNDS[index + 1] * CYCLE_DAYS) : CYCLE_DAYS
  return { start, end: Math.max(start, end) }
}
export const stageDays = visualStageDays

export type Look = { reveal: number; fade: number; bow: number; still: boolean }
export function lookOf(complete: boolean, frozen = false): Look {
  return { reveal: 1, fade: frozen ? 0.55 : 0, bow: 0, still: complete || frozen }
}
export function leftText(ms: number): Text {
  const hours = Math.floor(ms / HOUR)
  const minutes = Math.floor((ms % HOUR) / MIN)
  if (hours >= 1) return { zh: `${hours} 小时${minutes ? ` ${minutes} 分` : ''}`, en: `${hours}h${minutes ? ` ${minutes}m` : ''}` }
  const value = Math.max(1, minutes)
  return { zh: `${value} 分钟`, en: `${value} min` }
}
export function daysLeftText(ms: number): Text {
  const days = Math.ceil(ms / DAY)
  if (ms <= 0) return { zh: '已自然完成', en: 'Completed' }
  return { zh: `还有约 ${days} 日`, en: `About ${days} day${days > 1 ? 's' : ''} left` }
}
