import {
  asset,
  SUNFLOWER_ASSET_FILES,
  SUNFLOWER_BLOOM_POSTURE_FILES,
  SUNFLOWER_BUD_POSTURE_FILES,
  SUNFLOWER_EMERGENCE_POSTURE_FILES,
  SUNFLOWER_GERMINATION_POSTURE_FILES,
  SUNFLOWER_LEAVES_POSTURE_FILES,
  SUNFLOWER_MATURATION_POSTURE_FILES,
  SUNFLOWER_SEED_POSTURE_FILES,
  SUNFLOWER_STEM_POSTURE_FILES,
} from './assets'
import type { Text } from './i18n'
import type { PostureId } from './postures'

export type SpeciesId = 'sunflower' | 'cosmos' | 'ginkgo' | 'rose'

/**
 * How a species moves through time. This decides how its life is drawn:
 *  - once:     one arc from seed to seed (annuals)
 *  - seasonal: a ring that turns every year (deciduous tree)
 *  - repeat:   an arc whose blooming part loops back for another flush
 */
export type CycleKind = 'once' | 'seasonal' | 'repeat'

export type Stage = { id: string; name: Text; line: Text }

export type Art = {
  cutout: string
  /** source canvas width / height; defaults to the legacy 3:4 canvas */
  aspect?: number
  /** a soft ink layer that keeps pale petals and fine lines on toned walls */
  ink?: string
  /** main bloom/leaf inside the artwork, fraction of its box */
  focus: { x: number; y: number }
  /** stem base, fraction of width — the plant sways from here */
  base: number
  /** framing on the garden wall: artwork height (cqh), focus offset from centre (cqh), focus height (cqh) */
  frame: { h: number; dx: number; y: number }
}

export type Species = {
  id: SpeciesId
  name: Text
  latin: string
  art: Art
  cycle: CycleKind
  stages: Stage[]
  /**
   * Artwork per lifecycle stage, when a species has stage-specific art.
   * A missing entry means the stage has no artwork yet and must be shown as
   * such — another stage's picture is never borrowed.
   */
  stageArt?: Partial<Record<number, Art>>
  /** Dedicated posture paintings at a lifecycle stage; missing entries fall back to `stageArt`. */
  postureArt?: Partial<Record<PostureId, Partial<Record<number, Art>>>>
  /**
   * Day-by-day growth inside a stage: earlier keyframes (stage progress `at`,
   * 0–1) before the stage's standard painting, which takes over at `standardAt`.
   * Every keyframe carries all three postures.
   */
  growth?: Partial<Record<number, { frames: { at: number; art: Record<PostureId, Art> }[]; standardAt: number }>>
  /** for repeat bloomers: after this stage, the plant returns to `loopTo` for another flush */
  loop?: { from: number; to: number }
  /** example cycle lengths. Only the sunflower has confirmed numbers. */
  days?: { virtual: number; natural: number }
  /** close-up details inside an artwork that show part of another stage (labelled as such) */
  details?: Partial<Record<number, { x: number; y: number; zoom: number }>>
  /** first-release availability marker */
  firstRelease?: boolean
  intro: Text
  /** how each growth mode feels for this species — never borrowed from another */
  modes: Record<'virtual' | 'natural', Text>
  /**
   * Proportions of one life drawn over the same span of screen time:
   * when it is fully grown, and when it begins to fade (seed / leaf fall / petal fall).
   */
  rhythm: Record<'virtual' | 'natural', { grownAt: number; fadeAt: number }>
}

const s = (id: string, zh: string, en: string, lineZh: string, lineEn: string): Stage => ({
  id,
  name: { zh, en },
  line: { zh: lineZh, en: lineEn },
})

/**
 * Sunflower lifecycle paintings · Poised. One 960×1280 transparent canvas,
 * light from the upper left, stem base anchored at x≈0.47 on the bottom edge
 * (0.455 for Maturation, so its hanging head stays uncropped). Plants keep
 * their growing size within the canvas; `frame` only decides how each stage
 * sits on the garden wall (young stages lifted clear of the mist, flower
 * heads placed where the Blooming head sits).
 */
const FINAL_CANVAS = { w: 1200, h: 1500, artX: 120, artY: 220, previousW: 960, previousH: 1280 }
const finalPoint = ({ x, y }: { x: number; y: number }) => ({
  x: (x * FINAL_CANVAS.previousW + FINAL_CANVAS.artX) / FINAL_CANVAS.w,
  y: (y * FINAL_CANVAS.previousH + FINAL_CANVAS.artY) / FINAL_CANVAS.h,
})
const finalX = (x: number) => (x * FINAL_CANVAS.previousW + FINAL_CANVAS.artX) / FINAL_CANVAS.w

const sunflowerStage = (file: string, focus: { x: number; y: number }, base: number, frame: Art['frame']): Art => ({
  cutout: asset(file),
  aspect: FINAL_CANVAS.w / FINAL_CANVAS.h,
  focus: finalPoint(focus),
  base: finalX(base),
  // Preserve the authored pixels' on-screen scale after adding the final canvas margins.
  frame: { ...frame, h: frame.h * (FINAL_CANVAS.h / FINAL_CANVAS.previousH) },
})

const SUNFLOWER_STAGES: Record<number, Art> = {
  0: sunflowerStage(SUNFLOWER_ASSET_FILES[0], { x: 0.46, y: 0.34 }, 0.47, { h: 100, dx: -1.5, y: 34 }),
  1: sunflowerStage(SUNFLOWER_ASSET_FILES[1], { x: 0.47, y: 0.6 }, 0.47, { h: 100, dx: -0.8, y: 45 }),
  2: sunflowerStage(SUNFLOWER_ASSET_FILES[2], { x: 0.48, y: 0.42 }, 0.47, { h: 100, dx: 0, y: 32 }),
  3: sunflowerStage(SUNFLOWER_ASSET_FILES[3], { x: 0.465, y: 0.24 }, 0.47, { h: 100, dx: -1.2, y: 35.5 }),
  4: sunflowerStage(SUNFLOWER_ASSET_FILES[4], { x: 0.623, y: 0.125 }, 0.47, { h: 100, dx: 8.5, y: 24 }),
  5: sunflowerStage(SUNFLOWER_ASSET_FILES[5], { x: 0.594, y: 0.195 }, 0.47, { h: 100, dx: 8.5, y: 31 }),
  6: sunflowerStage(SUNFLOWER_ASSET_FILES[6], { x: 0.753, y: 0.203 }, 0.47, { h: 100, dx: 8.5, y: 31.8 }),
  7: sunflowerStage(SUNFLOWER_ASSET_FILES[7], { x: 0.759, y: 0.227 }, 0.455, { h: 100, dx: 8.5, y: 34.2 }),
}

const SUNFLOWER_EMERGENCE = SUNFLOWER_STAGES[1]
const SUNFLOWER_GERMINATION = SUNFLOWER_STAGES[0]
const SUNFLOWER_LEAVES = SUNFLOWER_STAGES[2]
const SUNFLOWER_STEM = SUNFLOWER_STAGES[3]
const SUNFLOWER_BUD = SUNFLOWER_STAGES[4]
const SUNFLOWER_BLOOM = SUNFLOWER_STAGES[5]
const SUNFLOWER_EMERGENCE_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_EMERGENCE, cutout: asset(SUNFLOWER_EMERGENCE_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_EMERGENCE,
  resting: { ...SUNFLOWER_EMERGENCE, cutout: asset(SUNFLOWER_EMERGENCE_POSTURE_FILES.resting) },
}
const SUNFLOWER_GERMINATION_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_GERMINATION, cutout: asset(SUNFLOWER_GERMINATION_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_GERMINATION,
  resting: { ...SUNFLOWER_GERMINATION, cutout: asset(SUNFLOWER_GERMINATION_POSTURE_FILES.resting) },
}
const SUNFLOWER_LEAVES_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_LEAVES, cutout: asset(SUNFLOWER_LEAVES_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_LEAVES,
  resting: { ...SUNFLOWER_LEAVES, cutout: asset(SUNFLOWER_LEAVES_POSTURE_FILES.resting) },
}
const SUNFLOWER_BLOOM_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_BLOOM, cutout: asset(SUNFLOWER_BLOOM_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_BLOOM,
  resting: { ...SUNFLOWER_BLOOM, cutout: asset(SUNFLOWER_BLOOM_POSTURE_FILES.resting) },
}
const SUNFLOWER_STEM_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_STEM, cutout: asset(SUNFLOWER_STEM_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_STEM,
  resting: { ...SUNFLOWER_STEM, cutout: asset(SUNFLOWER_STEM_POSTURE_FILES.resting) },
}
const SUNFLOWER_BUD_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_BUD, cutout: asset(SUNFLOWER_BUD_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_BUD,
  resting: { ...SUNFLOWER_BUD, cutout: asset(SUNFLOWER_BUD_POSTURE_FILES.resting) },
}
const SUNFLOWER_SEED = SUNFLOWER_STAGES[6]
const SUNFLOWER_SEED_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_SEED, cutout: asset(SUNFLOWER_SEED_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_SEED,
  resting: { ...SUNFLOWER_SEED, cutout: asset(SUNFLOWER_SEED_POSTURE_FILES.resting) },
}
const SUNFLOWER_MATURATION = SUNFLOWER_STAGES[7]
const SUNFLOWER_MATURATION_POSTURES: Record<PostureId, Art> = {
  flourishing: { ...SUNFLOWER_MATURATION, cutout: asset(SUNFLOWER_MATURATION_POSTURE_FILES.flourishing) },
  poised: SUNFLOWER_MATURATION,
  resting: { ...SUNFLOWER_MATURATION, cutout: asset(SUNFLOWER_MATURATION_POSTURE_FILES.resting) },
}
const SUNFLOWER_POSTURE_SETS: Partial<Record<number, Record<PostureId, Art>>> = {
  0: SUNFLOWER_GERMINATION_POSTURES,
  1: SUNFLOWER_EMERGENCE_POSTURES,
  2: SUNFLOWER_LEAVES_POSTURES,
  3: SUNFLOWER_STEM_POSTURES,
  4: SUNFLOWER_BUD_POSTURES,
  5: SUNFLOWER_BLOOM_POSTURES,
  6: SUNFLOWER_SEED_POSTURES,
  7: SUNFLOWER_MATURATION_POSTURES,
}
const sunflowerPostureArt = (posture: PostureId) =>
  Object.fromEntries(Object.entries(SUNFLOWER_POSTURE_SETS).map(([stage, set]) => [stage, set![posture]])) as Partial<Record<number, Art>>

/** In-stage growth keyframes derived from a stage's three posture paintings. */
const sunflowerKeyframe = (stage: number, key: string): Record<PostureId, Art> => {
  const file = (posture: PostureId) => `sunflower-${String(stage + 1).padStart(2, '0')}-${key}-${posture}.png`
  return {
    flourishing: { ...SUNFLOWER_STAGES[stage], cutout: asset(file('flourishing')) },
    poised: { ...SUNFLOWER_STAGES[stage], cutout: asset(file('poised')) },
    resting: { ...SUNFLOWER_STAGES[stage], cutout: asset(file('resting')) },
  }
}
const SUNFLOWER_GROWTH: Species['growth'] = {
  0: { frames: [{ at: 0, art: sunflowerKeyframe(0, 'k1') }, { at: 0.3, art: sunflowerKeyframe(0, 'k2') }], standardAt: 0.6 },
  1: { frames: [{ at: 0, art: sunflowerKeyframe(1, 'k1') }, { at: 0.3, art: sunflowerKeyframe(1, 'k2') }], standardAt: 0.6 },
  2: { frames: [{ at: 0, art: sunflowerKeyframe(2, 'k1') }, { at: 0.3, art: sunflowerKeyframe(2, 'k2') }], standardAt: 0.6 },
  3: { frames: [{ at: 0, art: sunflowerKeyframe(3, 'k1') }, { at: 0.3, art: sunflowerKeyframe(3, 'k2') }], standardAt: 0.6 },
  4: { frames: [{ at: 0, art: sunflowerKeyframe(4, 'k1') }, { at: 0.3, art: sunflowerKeyframe(4, 'k2') }], standardAt: 0.6 },
  5: { frames: [{ at: 0, art: sunflowerKeyframe(5, 'k1') }, { at: 0.3, art: sunflowerKeyframe(5, 'k2') }], standardAt: 0.6 },
  6: { frames: [{ at: 0, art: sunflowerKeyframe(6, 'k1') }, { at: 0.3, art: sunflowerKeyframe(6, 'k2') }], standardAt: 0.6 },
  7: { frames: [{ at: 0, art: sunflowerKeyframe(7, 'k1') }, { at: 0.3, art: sunflowerKeyframe(7, 'k2') }], standardAt: 0.6 },
}

export const SPECIES: Record<SpeciesId, Species> = {
  sunflower: {
    id: 'sunflower',
    name: { zh: '向日葵', en: 'Sunflower' },
    latin: 'Helianthus annuus',
    art: SUNFLOWER_BLOOM,
    cycle: 'once',
    /* the formal sunflower lifecycle: eight stages */
    stages: [
      s('germination', '种子萌发', 'Germination', '种子吸水膨胀，种皮裂开，胚根出现。', 'The seed swells with water, its coat splits, the first root appears.'),
      s('emergence', '出土展叶', 'Emergence', '嫩芽破土，子叶展开，幼苗建立。', 'The shoot breaks ground, seed leaves open, a seedling takes hold.'),
      s('leaves', '真叶生长', 'Leaf Development', '真叶渐次出现、增多、展开，植株逐渐丰满。', 'True leaves appear, multiply and unfold; the plant fills out.'),
      s('stem', '茎秆伸长', 'Stem Elongation', '茎秆明显长高，叶片持续生长，主体结构成形。', 'The stem rises, leaves keep growing, the plant takes its shape.'),
      s('bud', '花蕾形成', 'Bud Formation', '顶端花序出现，花蕾渐大，外围花瓣开始显现。', 'A flower head forms at the top; the bud swells and outer petals begin to show.'),
      s('bloom', '盛放', 'Blooming', '花蕾打开，花瓣展开，花盘完整盛放。', 'The bud opens, petals spread, the head in full bloom.'),
      s('seed', '结籽', 'Seed Development', '花瓣渐渐凋谢，花盘内的种子形成并充实。', 'Petals fade; seeds form and fill within the head.'),
      s('maturation', '成熟', 'Maturation', '种子成熟，花盘与苞片转黄变褐，植株自然衰老。', 'Seeds ripen; head and bracts turn yellow, then brown, as the plant ages naturally.'),
    ],
    /* eight final approved stages · Poised */
    stageArt: SUNFLOWER_STAGES,
    /* dedicated living-state paintings for all eight stages */
    postureArt: {
      flourishing: sunflowerPostureArt('flourishing'),
      poised: sunflowerPostureArt('poised'),
      resting: sunflowerPostureArt('resting'),
    },
    /* day-by-day growth keyframes for all eight stages */
    growth: SUNFLOWER_GROWTH,
    days: { virtual: 35, natural: 85 },
    /* the side bud inside the Blooming painting — a close-up only, not a whole-plant Bud Formation picture */
    details: { 4: { x: 0.3, y: 0.29, zoom: 3.4 } },
    firstRelease: true,
    intro: { zh: '一季的光，一生追随。', en: 'A whole season, spent following the sun.' },
    modes: {
      virtual: { zh: '种子萌发、早期生长与结籽加快，把更多时光留给盛放。', en: 'Germination, early growth and seed development pass quickly, leaving more time in bloom.' },
      natural: { zh: '从种子开始，完整经历一生。', en: 'From seed, through every stage of its life.' },
    },
    /* unused for the sunflower: its rhythm is the eight-stage timing in lifecycle.ts */
    rhythm: { virtual: { grownAt: 0.3, fadeAt: 0.8 }, natural: { grownAt: 0.65, fadeAt: 0.8 } },
  },
  cosmos: {
    id: 'cosmos',
    name: { zh: '雏菊', en: 'Cosmos' },
    latin: 'Cosmos bipinnatus',
    art: {
      cutout: asset('cosmos-cutout.webp'),
      ink: asset('cosmos-ink.webp'),
      focus: { x: 0.49, y: 0.12 },
      base: 0.48,
      frame: { h: 96, dx: 6, y: 22 },
    },
    cycle: 'once',
    stages: [
      s('seed', '种子', 'Seed', '细长的种子，等待春天。', 'A slender seed, waiting for spring.'),
      s('sprout', '萌发', 'Sprouting', '两片子叶，轻轻张开。', 'Two seed leaves, gently open.'),
      s('branch', '抽枝', 'Branching out', '细叶如羽，枝条舒展。', 'Feathery leaves, branches spreading.'),
      s('flower', '花开', 'Flowering', '花一朵接一朵地开。', 'Flowers, one after another.'),
      s('seed-set', '结籽', 'Setting seed', '花谢处，留下新的种子。', 'Where flowers fall, new seeds remain.'),
    ],
    intro: { zh: '轻盈细碎，开满一整个秋天。', en: 'Light and airy, flowering into autumn.' },
    modes: {
      virtual: { zh: '加速萌发与抽枝，让花一朵接一朵开得更久。', en: 'Early growth passes quickly; flowers keep coming for longer.' },
      natural: { zh: '从一粒细长的种子开始，循季节开过一季。', en: 'From a slender seed, flowering through one full season.' },
    },
    rhythm: { virtual: { grownAt: 0.22, fadeAt: 0.9 }, natural: { grownAt: 0.5, fadeAt: 0.85 } },
  },
  ginkgo: {
    id: 'ginkgo',
    name: { zh: '银杏', en: 'Ginkgo' },
    latin: 'Ginkgo biloba',
    art: {
      cutout: asset('ginkgo-cutout.webp'),
      ink: asset('ginkgo-ink.webp'),
      focus: { x: 0.5, y: 0.12 },
      base: 0.42,
      frame: { h: 96, dx: 5, y: 19 },
    },
    cycle: 'seasonal',
    stages: [
      s('budbreak', '萌芽', 'Bud break', '枝头冒出小小的芽。', 'Small buds open along the branch.'),
      s('leafing', '展叶', 'Leafing out', '扇形的叶，一片片展开。', 'Fan-shaped leaves unfold, one by one.'),
      s('summer', '盛夏', 'High summer', '满枝浓绿，安静生长。', 'Deep green, growing quietly.'),
      s('gold', '转黄', 'Turning gold', '叶色由绿入金。', 'Green giving way to gold.'),
      s('fall', '落叶', 'Leaf fall', '金叶落尽，枝条清朗。', 'The gold falls; the branches clear.'),
      s('rest', '冬眠', 'Winter rest', '静静休眠，等待下一个春天。', 'Resting, waiting for another spring.'),
    ],
    intro: { zh: '一年一轮，岁岁相见。', en: 'A ring of seasons, year after year.' },
    modes: {
      virtual: { zh: '一轮四季在更短的时光里走过，金黄停留得更久。', en: 'A year of seasons in a shorter span, with the gold lingering longer.' },
      natural: { zh: '随真实的四季轮转，一年一轮，岁岁相见。', en: 'Turning with the real seasons, one ring each year.' },
    },
    rhythm: { virtual: { grownAt: 0.18, fadeAt: 0.8 }, natural: { grownAt: 0.4, fadeAt: 0.68 } },
  },
  rose: {
    id: 'rose',
    name: { zh: '玫瑰', en: 'Rose' },
    latin: 'Rosa',
    art: {
      cutout: asset('rose-cutout.webp'),
      ink: asset('rose-ink.webp'),
      focus: { x: 0.45, y: 0.21 },
      base: 0.47,
      frame: { h: 98, dx: 7, y: 30 },
    },
    cycle: 'repeat',
    stages: [
      s('budbreak', '萌芽', 'Bud break', '休眠的枝上，红芽初绽。', 'Red buds wake on resting canes.'),
      s('canes', '抽枝', 'New canes', '新枝抽长，叶片舒展。', 'New canes lengthen, leaves unfold.'),
      s('bud', '孕蕾', 'Budding', '枝头孕出花蕾。', 'Buds gather at the tips.'),
      s('bloom', '绽放', 'In bloom', '花瓣层层打开。', 'Petal by petal, it opens.'),
      s('fall', '谢花', 'Petal fall', '花瓣落下，再次积蓄。', 'Petals fall; it gathers again.'),
      s('rest', '冬眠', 'Winter rest', '入冬休眠，静待来年。', 'Winter rest, until next year.'),
    ],
    loop: { from: 4, to: 1 },
    details: { 2: { x: 0.79, y: 0.25, zoom: 4 } },
    intro: { zh: '一季之中，可以再开一次。', en: 'In one season, it can bloom again.' },
    modes: {
      virtual: { zh: '萌芽与抽枝加快，花期更常回来。', en: 'Waking and new canes come sooner; blooms return more often.' },
      natural: { zh: '随真实的季节萌芽、开花，花后再积蓄一季。', en: 'Waking and flowering with the real seasons, gathering again after each bloom.' },
    },
    rhythm: { virtual: { grownAt: 0.2, fadeAt: 0.9 }, natural: { grownAt: 0.45, fadeAt: 0.8 } },
  },
}

export const SPECIES_ORDER: SpeciesId[] = ['cosmos', 'sunflower', 'ginkgo', 'rose']

/** V1.2 offers the complete experience for the sunflower only. */
export const AVAILABLE: SpeciesId[] = ['sunflower']

/** How a species' life is shaped, said in one line. */
export const CYCLE_TEXT: Record<CycleKind, Text> = {
  once: { zh: '一生一次，从种子到种子', en: 'One life, seed to seed' },
  seasonal: { zh: '一年一轮，岁岁往复', en: 'A ring of seasons, every year' },
  repeat: { zh: '花后回到抽枝，可再开一季', en: 'Returns to new canes and blooms again' },
}

export const stageCountText = (sp: Species): Text => ({
  zh: `${['', '', '', '', '四', '五', '六', '七', '八'][sp.stages.length] ?? sp.stages.length}个阶段`,
  en: `${sp.stages.length} stages`,
})

/** Day counts exist only where they are confirmed (the sunflower). */
export function daysText(sp: Species, mode: 'virtual' | 'natural'): Text | null {
  if (!sp.days) return null
  const n = sp.days[mode]
  const zh = n === 35 ? '约三十五日' : n === 85 ? '约八十五日' : `约${n}日`
  return { zh: `${sp.name.zh}${zh}一生`, en: `About ${n} days for the ${sp.name.en.toLowerCase()}` }
}

/**
 * The artwork for a species at a stage, or null when that stage has none yet.
 * Species without stage-specific art keep their single artwork (unchanged).
 */
export function artFor(sp: Species, stage: number, posture: PostureId = 'poised'): Art | null {
  const postureArt = sp.postureArt?.[posture]?.[stage]
  if (postureArt) return postureArt
  if (!sp.stageArt) return sp.art
  return sp.stageArt[stage] ?? null
}

/** The keyframes of a stage in growth order; a stage without growth art has its one painting at 0. */
export function growthFrames(sp: Species, stage: number, posture: PostureId = 'poised'): { at: number; art: Art }[] {
  const standard = artFor(sp, stage, posture)
  if (!standard) return []
  const growth = sp.growth?.[stage]
  if (!growth) return [{ at: 0, art: standard }]
  return [...growth.frames.map((f) => ({ at: f.at, art: f.art[posture] })), { at: growth.standardAt, art: standard }]
}

export type Frame = { art: Art; next?: { art: Art; mix: number } }

/**
 * The picture at a moment inside a stage. Each keyframe holds until the day
 * before the next one, then crossfades into it over about one day; the last
 * keyframe crossfades into the next stage's first. Without `t` this is the
 * stage's standard painting.
 */
export function frameFor(sp: Species, stage: number, posture: PostureId, t?: number, days = 1): Frame | null {
  const frames = growthFrames(sp, stage, posture)
  if (!frames.length) return null
  if (t === undefined) return { art: frames[frames.length - 1].art }
  let i = 0
  frames.forEach((f, k) => {
    if (f.at <= t) i = k
  })
  const end = i + 1 < frames.length ? frames[i + 1].at : 1
  const span = Math.min(1 / Math.max(1, days), (end - frames[i].at) / 2)
  const art = frames[i].art
  if (t <= end - span) return { art }
  const next = i + 1 < frames.length ? frames[i + 1].art : stage + 1 < sp.stages.length ? growthFrames(sp, stage + 1, posture)[0]?.art : undefined
  if (!next) return { art }
  return { art, next: { art: next, mix: Math.min(1, (t - (end - span)) / span) } }
}
