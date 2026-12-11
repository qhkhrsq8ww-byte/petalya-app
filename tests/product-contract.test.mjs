import test from 'node:test'
import {
  DAY,
  CYCLE_DAYS,
  LOGICAL_STAGE_IDS,
  logicalStageOf,
  normalizeMode,
  SUNFLOWER_VISUAL_STAGE_TO_LOGICAL,
  VISUAL_STAGE_BOUNDS,
  visualStageOf,
} from '../recovery/figma-make-export-2026-12-07/src/petalya/lifecycle.ts'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  DEFAULT_POSTURE,
  PLANT_POSTURES,
  SUNFLOWER_CYCLES,
  SUNFLOWER_LOGICAL_STAGES,
  SUNFLOWER_VISUAL_STAGE_TO_LOGICAL as CONTRACT_VISUAL_STAGE_TO_LOGICAL,
  SUNFLOWER_VISUAL_STAGES,
} from '../lib/product-contract.ts'

test('sunflower exposes eight visual key stages with the canonical IDs', async () => {
  assert.equal(SUNFLOWER_VISUAL_STAGES.length, 8)
  const source = await readFile(new URL('../recovery/figma-make-export-2026-12-07/src/petalya/species.ts', import.meta.url), 'utf8')
  const sunflower = source.split('  sunflower: {')[1].split('  cosmos: {')[0]
  const stageIds = [...sunflower.matchAll(/s\('([^']+)'/g)].map((match) => match[1])
  assert.deepEqual(stageIds, SUNFLOWER_VISUAL_STAGES)
})

test('plant posture contract contains exactly the three frozen states', () => {
  assert.deepEqual(PLANT_POSTURES, ['flourishing', 'poised', 'resting'])
  assert.equal(DEFAULT_POSTURE, 'poised')
})

test('sunflower has one natural-reference lifecycle and no virtual mode', () => {
  assert.deepEqual(SUNFLOWER_CYCLES, { naturalReference: 119 })
  assert.deepEqual(CYCLE_DAYS, { natural: 119 })
})

test('six logical lifecycle states remain distinct from eight visual milestones', () => {
  assert.deepEqual(LOGICAL_STAGE_IDS, SUNFLOWER_LOGICAL_STAGES)
  assert.equal(SUNFLOWER_VISUAL_STAGES.length, 8)
  assert.equal(SUNFLOWER_VISUAL_STAGE_TO_LOGICAL.length, 8)
  assert.deepEqual(SUNFLOWER_VISUAL_STAGE_TO_LOGICAL, CONTRACT_VISUAL_STAGE_TO_LOGICAL)
  assert.deepEqual([...new Set(SUNFLOWER_VISUAL_STAGE_TO_LOGICAL)], [...LOGICAL_STAGE_IDS])
})

test('eight visual milestones map to the six V2.3 logical states', () => {
  assert.deepEqual(SUNFLOWER_VISUAL_STAGE_TO_LOGICAL, [
    'SEED', 'SPROUTING', 'GROWING', 'GROWING',
    'BUDDING', 'BLOOMING', 'MATURATION', 'MATURATION',
  ])
})

test('logical lifecycle projection follows the single natural-reference timeline', () => {
  for (let i = 0; i < SUNFLOWER_VISUAL_STAGE_TO_LOGICAL.length; i += 1) {
    const progress = VISUAL_STAGE_BOUNDS.natural[i] + 0.0001
    const now = progress * CYCLE_DAYS.natural * DAY
    assert.equal(visualStageOf({ sownAt: 0 }, now), i)
    assert.equal(logicalStageOf({ sownAt: 0 }, now), SUNFLOWER_VISUAL_STAGE_TO_LOGICAL[i])
  }
})


test('onboarding uses the approved Petalya brand and product language', async () => {
  const source = await readFile(new URL('../recovery/figma-make-export-2026-12-07/src/petalya/screens/Onboarding.tsx', import.meta.url), 'utf8')
  for (const copy of [
    '认识花时',
    '花时 · Petalya',
    '万物有时',
    'Your Life. Your Bloom.',
    '养花，照见自己',
    '赠花，安静关心',
    '选择你的本命植物',
    '选择一株你喜欢的植物，它会陪伴你的日常。',
    '生机代表较为充盈，舒展代表相对平稳，静养代表需要休息。姿态只作日常映照，不是健康评价。',
    '接入健康数据',
    '可用于映照的健康数据',
    '花时如何判断',
    'Demo 数据说明',
    '当前版本为交互演示，使用模拟健康数据展示植物变化',
    '使用模拟数据继续',
    '暂不连接',
    '你好，',
    '进入花园',
  ]) {
    assert.ok(source.includes(copy), `onboarding copy should include: ${copy}`)
  }
})

test('dedicated sunflower posture artwork remains limited to Blooming stage 06', async () => {
  const source = await readFile(new URL('../recovery/figma-make-export-2026-12-07/src/petalya/species.ts', import.meta.url), 'utf8')
  const block = source.slice(source.indexOf('postureArt:'), source.indexOf('days:', source.indexOf('postureArt:')))
  assert.match(block, /flourishing:\s*\{\s*5:/)
  assert.match(block, /poised:\s*\{\s*5:/)
  assert.match(block, /resting:\s*\{\s*5:/)
  assert.equal((source.match(/sunflower-06-(?:flourishing|poised|resting)\.png/g) ?? []).length, 3)
})


test('legacy stored lifecycle modes normalize to the single natural mode', () => {
  assert.equal(normalizeMode('virtual'), 'natural')
  assert.equal(normalizeMode('natural'), 'natural')
  assert.equal(normalizeMode(undefined), 'natural')
})
