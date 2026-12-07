import test from 'node:test'
import {
  DAY,
  CYCLE_DAYS,
  LOGICAL_STAGE_IDS,
  logicalStageOf,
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

test('35/85 day reference cycles are scoped to sunflower', () => {
  assert.deepEqual(SUNFLOWER_CYCLES, { virtual: 35, naturalReference: 85 })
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

test('logical lifecycle projection follows the mapped visual milestone in both modes', () => {
  for (const mode of ['virtual', 'natural']) {
    for (let i = 0; i < SUNFLOWER_VISUAL_STAGE_TO_LOGICAL.length; i += 1) {
      const progress = VISUAL_STAGE_BOUNDS[mode][i] + 0.0001
      const now = progress * CYCLE_DAYS[mode] * DAY
      assert.equal(visualStageOf({ sownAt: 0, mode }, now), i)
      assert.equal(logicalStageOf({ sownAt: 0, mode }, now), SUNFLOWER_VISUAL_STAGE_TO_LOGICAL[i])
    }
  }
})
