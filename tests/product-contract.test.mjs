import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_POSTURE,
  PLANT_POSTURES,
  SUNFLOWER_CYCLES,
  SUNFLOWER_VISUAL_STAGES,
} from '../lib/product-contract.ts'

test('sunflower exposes eight visual key stages', () => {
  assert.equal(SUNFLOWER_VISUAL_STAGES.length, 8)
})

test('plant posture contract contains exactly the three frozen states', () => {
  assert.deepEqual(PLANT_POSTURES, ['flourishing', 'poised', 'resting'])
  assert.equal(DEFAULT_POSTURE, 'poised')
})

test('35/85 day reference cycles are scoped to sunflower', () => {
  assert.deepEqual(SUNFLOWER_CYCLES, { virtual: 35, naturalReference: 85 })
})
