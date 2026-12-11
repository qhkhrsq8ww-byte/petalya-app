import test from "node:test"
import assert from "node:assert/strict"
import { createTreeSkeleton, sampleTreeGrowth, treePresetNames } from "../src/botanical/core/tree-skeleton.ts"

test("tree presets create stable parent-child skeletons with distinct silhouettes", () => {
  for (const preset of treePresetNames()) {
    const a = createTreeSkeleton(preset, "same-seed")
    const b = createTreeSkeleton(preset, "same-seed")
    assert.deepEqual(a, b)
    assert.ok(a.nodes.length > 20)
    assert.equal(a.nodes[0].parentId, null)
    assert.ok(a.nodes.every(node => node.parentId === null || a.nodes.some(parent => parent.id === node.parentId)))
  }
  const pine = createTreeSkeleton("pine", "shape")
  const willow = createTreeSkeleton("willow", "shape")
  const cherry = createTreeSkeleton("cherry", "shape")
  assert.notEqual(pine.topologyHash, willow.topologyHash)
  assert.notEqual(willow.topologyHash, cherry.topologyHash)
})

test("tree node growth is age-driven, continuous, and baseline-based", () => {
  const skeleton = createTreeSkeleton("cherry", "growth")
  const early = sampleTreeGrowth(skeleton, 1)
  const middle = sampleTreeGrowth(skeleton, 3)
  const mature = sampleTreeGrowth(skeleton, 7)
  const id = skeleton.nodes.find(node => node.kind === "branch" && node.generation === 1).id
  const get = list => list.find(node => node.id === id)
  assert.ok(get(early).growthProgress <= get(middle).growthProgress)
  assert.ok(get(middle).growthProgress <= get(mature).growthProgress)
  assert.ok(get(early).length <= get(middle).length)
  assert.ok(get(middle).length <= get(mature).length)
  assert.deepEqual(sampleTreeGrowth(skeleton, 3), middle)
  assert.deepEqual(sampleTreeGrowth(skeleton, 1), early)
})

test("tree branch samples remain finite and child attachment follows parent growth", () => {
  const skeleton = createTreeSkeleton("willow", "geometry")
  for (const age of [0, 0.5, 1, 2, 4, 8, 12]) {
    const samples = sampleTreeGrowth(skeleton, age)
    assert.ok(samples.every(node => [node.length, node.radius, node.start.x, node.start.y, node.start.z, node.end.x, node.end.y, node.end.z].every(Number.isFinite)))
    assert.ok(samples.every(node => node.growthProgress >= 0 && node.growthProgress <= 1))
  }
  const samples = sampleTreeGrowth(skeleton, 8)
  const child = samples.find(node => node.parentId !== null && node.growthProgress > 0)
  const parent = samples.find(node => node.id === child.parentId)
  assert.ok(child.start.y > 0)
  assert.ok(parent.length > 0)
})

test("different seeds alter individual tree form without changing preset contract", () => {
  const a = createTreeSkeleton("pine", "seed-a")
  const b = createTreeSkeleton("pine", "seed-b")
  assert.notDeepEqual(a.nodes.map(n => n.direction), b.nodes.map(n => n.direction))
  assert.deepEqual(a.nodes.map(n => n.id), b.nodes.map(n => n.id))
})
