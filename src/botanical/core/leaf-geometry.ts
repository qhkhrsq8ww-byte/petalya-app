import type { RigVec2 } from "./rig-pose.ts"

export interface LeafOutlineStation {
  /** Normalized distance from petiole base (0) to leaf tip (1). */
  t: number
  /** Half-width in local plant units, before posture deformation. */
  halfWidth: number
  /** Lateral centerline offset in local plant units. */
  centerOffset: number
}

export interface LeafGeometry {
  coordinateSpace: "leaf-local-x-forward"
  length: number
  maximumWidth: number
  petioleLength: number
  /** Dense paired contour samples; suitable for SVG, Canvas and mesh renderers. */
  leftContour: RigVec2[]
  rightContour: RigVec2[]
  centerline: RigVec2[]
  stations: LeafOutlineStation[]
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

/**
 * Build a species-specific sunflower leaf outline in leaf-local coordinates.
 * Geometry is explicit and renderer-neutral; posture can deform the contour
 * without changing canonical biological dimensions.
 */
export function createSunflowerLeafGeometry(input: {
  length: number
  widthRatio: number
  petioleLength: number
  unfold: number
  senescence: number
  node: number
  turgor: number
  samples?: number
}): LeafGeometry {
  const length = Math.max(0.001, input.length)
  const matureWidthFactor = 0.34 + 0.12 * Math.sin((input.node / 13) * Math.PI)
  const widthDevelopment = 0.34 + 0.66 * smoothstep(input.unfold)
  const senescenceNarrowing = 1 - clamp01(input.senescence) * 0.12
  const maximumWidth = length * input.widthRatio * matureWidthFactor * widthDevelopment * senescenceNarrowing
  const samples = Math.max(8, Math.min(32, Math.floor(input.samples ?? 24)))
  const stations: LeafOutlineStation[] = []
  const leftContour: RigVec2[] = []
  const rightContour: RigVec2[] = []
  const centerline: RigVec2[] = []

  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples
    // Sunflower leaves are broadest just beyond the middle, tapering to a
    // pointed apex and a narrower, petiole-connected base.
    const basal = smoothstep(t / 0.34)
    const apical = smoothstep((1 - t) / 0.30)
    const widthEnvelope = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.82))), 0.78)
    const baseShoulder = 0.28 + 0.72 * basal
    const apexTaper = 0.12 + 0.88 * apical
    const senescenceCurl = clamp01(input.senescence) * Math.sin(t * Math.PI) * 0.035 * length
    const centerOffset = Math.sin(t * Math.PI) * (1 - clamp01(input.turgor)) * 0.025 * length
    const halfWidth = maximumWidth * widthEnvelope * baseShoulder * apexTaper * 0.5
    const x = t * length
    stations.push({ t, halfWidth, centerOffset })
    centerline.push({ x, y: centerOffset + senescenceCurl })
    leftContour.push({ x, y: centerOffset + senescenceCurl + halfWidth })
    rightContour.push({ x, y: centerOffset + senescenceCurl - halfWidth })
  }

  return {
    coordinateSpace: "leaf-local-x-forward",
    length,
    maximumWidth,
    petioleLength: Math.max(0, input.petioleLength),
    leftContour,
    rightContour,
    centerline,
    stations,
  }
}
