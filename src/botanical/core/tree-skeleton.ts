/**
 * Deterministic woody-plant skeletons.
 *
 * Ported concepts from IPGS-PIE's PlantNode/L-System workflow:
 * stable parent-child topology, seed-derived variation, species presets,
 * and age-driven per-node growth. This is a native TypeScript implementation;
 * it does not import the upstream Qt/C++ runtime.
 */
export type TreePreset = "pine" | "willow" | "cherry"
export type TreeNodeKind = "trunk" | "branch" | "bud"

export interface Vec3 { x: number; y: number; z: number }

export interface TreeSkeletonNode {
  id: string
  parentId: string | null
  kind: TreeNodeKind
  generation: number
  /** Normalized attachment point along the parent segment. */
  parentAttachment: number
  direction: Vec3
  baseLength: number
  baseRadius: number
  birthAge: number
  growthDuration: number
  health: number
}

export interface TreeSkeleton {
  preset: TreePreset
  seed: string
  nodes: readonly TreeSkeletonNode[]
  topologyHash: string
}

export interface TreeNodeSample extends TreeSkeletonNode {
  growthProgress: number
  length: number
  radius: number
  start: Vec3
  end: Vec3
  visible: boolean
}

const PRESETS: Record<TreePreset, {
  trunkSegments: number; branchLevels: number; branchesPerWhorl: number
  trunkLength: number; branchLength: number; branchAngle: number
  droop: number; whorlInterval: number; growthYears: number
}> = {
  pine: { trunkSegments: 9, branchLevels: 3, branchesPerWhorl: 5, trunkLength: 0.42, branchLength: 0.34, branchAngle: 0.82, droop: 0.08, whorlInterval: 0.88, growthYears: 8 },
  willow: { trunkSegments: 6, branchLevels: 3, branchesPerWhorl: 4, trunkLength: 0.38, branchLength: 0.48, branchAngle: 1.02, droop: 0.62, whorlInterval: 0.92, growthYears: 6 },
  cherry: { trunkSegments: 7, branchLevels: 3, branchesPerWhorl: 4, trunkLength: 0.4, branchLength: 0.42, branchAngle: 0.94, droop: 0.18, whorlInterval: 0.9, growthYears: 7 },
}

function hash(text: string): number {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}
function random(seed: string, key: string): number {
  let x = hash(seed + ":" + key) + 0x6d2b79f5
  x = Math.imul(x ^ (x >>> 15), x | 1)
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61)
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
function normalize(v: Vec3): Vec3 {
  const n = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / n, y: v.y / n, z: v.z / n }
}
function direction(angle: number, azimuth: number, droop: number, jitter: number): Vec3 {
  return normalize({
    x: Math.sin(angle + jitter) * Math.cos(azimuth),
    y: Math.cos(angle) - droop,
    z: Math.sin(angle + jitter) * Math.sin(azimuth),
  })
}
function smoothstep(t: number): number {
  const v = Math.max(0, Math.min(1, t))
  return v * v * (3 - 2 * v)
}

/** Creates a stable woody skeleton; the same preset and seed always produce identical node IDs and topology. */
export function createTreeSkeleton(preset: TreePreset, seed: string): TreeSkeleton {
  const config = PRESETS[preset]
  const nodes: TreeSkeletonNode[] = []
  const trunkIds: string[] = []
  for (let i = 0; i < config.trunkSegments; i++) {
    const id = `trunk-${i}`
    trunkIds.push(id)
    nodes.push({
      id, parentId: i === 0 ? null : trunkIds[i - 1], kind: "trunk",
      generation: 0, parentAttachment: 1, direction: normalize({ x: (random(seed, id + ":lean") - 0.5) * 0.05, y: 1, z: (random(seed, id + ":lean-z") - 0.5) * 0.05 }),
      baseLength: config.trunkLength * (1 - i / (config.trunkSegments * 1.8)),
      baseRadius: 0.085 * (1 - i / (config.trunkSegments * 1.25)),
      birthAge: i * config.growthYears * 0.09, growthDuration: config.growthYears * 0.16, health: 1,
    })
  }

  let frontier = trunkIds.slice(1, -1)
  for (let level = 1; level <= config.branchLevels; level++) {
    const next: string[] = []
    for (let p = 0; p < frontier.length; p++) {
      const parentId = frontier[p]
      const parentIndex = nodes.findIndex(n => n.id === parentId)
      const parent = nodes[parentIndex]
      for (let b = 0; b < config.branchesPerWhorl; b++) {
        const id = `g${level}-${parentId}-b${b}`
        const azimuth = (b / config.branchesPerWhorl) * Math.PI * 2 + random(seed, id + ":phase") * 0.22
        const jitter = (random(seed, id + ":jitter") - 0.5) * 0.18
        const angle = config.branchAngle + (level - 1) * 0.12
        nodes.push({
          id, parentId, kind: "branch", generation: level,
          parentAttachment: 0.72 + random(seed, id + ":attach") * 0.2,
          direction: direction(angle, azimuth, config.droop * (0.35 + level * 0.2), jitter),
          baseLength: config.branchLength * Math.pow(0.62, level - 1) * (0.88 + random(seed, id + ":length") * 0.24),
          baseRadius: Math.max(0.006, parent.baseRadius * (preset === "pine" ? 0.56 : 0.48)),
          birthAge: parent.birthAge + config.growthYears * (0.13 + level * 0.12) + p * 0.015,
          growthDuration: config.growthYears * 0.18, health: 1,
        })
        next.push(id)
      }
    }
    frontier = next
  }
  const topologyHash = nodes.map(n => `${n.id}:${n.parentId ?? "root"}`).join("|")
  return { preset, seed, nodes, topologyHash }
}

/**
 * Samples all nodes from immutable baseline geometry. It never multiplies a
 * previously sampled length/radius, so repeated or out-of-order sampling cannot drift.
 */
export function sampleTreeGrowth(skeleton: TreeSkeleton, ageYears: number): TreeNodeSample[] {
  const age = Number.isFinite(ageYears) ? Math.max(0, ageYears) : 0
  const byId = new Map<string, TreeNodeSample>()
  const samples: TreeNodeSample[] = []
  for (const node of skeleton.nodes) {
    const progress = smoothstep((age - node.birthAge) / Math.max(0.001, node.growthDuration))
    const parent = node.parentId ? byId.get(node.parentId) : undefined
    const start = parent
      ? {
          x: parent.start.x + (parent.end.x - parent.start.x) * node.parentAttachment,
          y: parent.start.y + (parent.end.y - parent.start.y) * node.parentAttachment,
          z: parent.start.z + (parent.end.z - parent.start.z) * node.parentAttachment,
        }
      : { x: 0, y: 0, z: 0 }
    const length = node.baseLength * progress
    const end = {
      x: start.x + node.direction.x * length,
      y: start.y + node.direction.y * length,
      z: start.z + node.direction.z * length,
    }
    const sample: TreeNodeSample = {
      ...node, growthProgress: progress, length,
      radius: node.baseRadius * Math.sqrt(progress),
      start, end, visible: progress > 0.001,
    }
    byId.set(node.id, sample)
    samples.push(sample)
  }
  return samples
}

export function treePresetNames(): readonly TreePreset[] {
  return ["pine", "willow", "cherry"]
}
