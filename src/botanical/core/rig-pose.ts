import type { PlantPosture } from "../../../lib/product-contract.ts"
import type { CanonicalPlantState } from "./canonical-state.ts"
import { stemAnchorAt } from "./stem-anchors.ts"
import { SUNFLOWER_MORPHOLOGY } from "../species/sunflower.ts"
import { createSunflowerLeafGeometry, type LeafGeometry } from "./leaf-geometry.ts"

export type RigVec2 = { x: number; y: number }
export type RigVec3 = RigVec2 & { z: number }
export type RigOrganType = "root" | "stem-segment" | "cotyledon" | "leaf" | "flower-head" | "bract" | "ray-floret" | "disc-floret"

export interface PlantRigOrganPose {
  organId: string
  organType: RigOrganType
  attachmentId: string
  parentNodeId?: string
  endAnchorId?: string
  endPosition?: RigVec3
  endCanvasPosition?: RigVec2
  attachment: RigVec3
  position: RigVec3
  /** Radians, counter-clockwise in plant-local Y-up space. */
  rotation: number
  scale: RigVec2
  opacity: number
  depth: number
  /** Semantic pivot role; exact pixel pivot is measured by Figmake and stored in its asset manifest. */
  pivotRole: "base-center" | "petiole-base" | "peduncle-base" | "organ-center" | "root-crown"
  occlusionGroup: string
  channels: Record<string, number>
  /** Explicit local-space contour for organ-level renderers. */
  geometry?: LeafGeometry
  canvasPosition: RigVec2
  canvasRotation: number
}

export interface PlantRigPose {
  schemaVersion: 1
  speciesId: "helianthus-annuus"
  seed: string
  ageDays: number
  biologicalAgeDays: number
  thermalTimeGdd: number
  phenologyStage: string
  referenceProfileId: string
  phenologyStatus: string
  keyframe: { index: number; progress: number }
  sourcePosture: PlantPosture
  posture: PlantPosture
  postureDelta: number
  coordinateSpace: "plant-local-y-up"
  canvas: {
    width: 1024
    height: 1024
    origin: { x: 512; y: 900 }
    pixelsPerUnit: 420
    imageYAxis: "down"
  }
  anchors: Array<{ anchorId: string; position: RigVec3; canvasPosition: RigVec2 }>
  organs: PlantRigOrganPose[]
  occlusionOrder: string[]
  stateHash: string
  poseHash: string
}

const POSTURE_LEVEL: Record<PlantPosture, number> = {
  flourishing: 1,
  poised: 0,
  resting: -1,
}

const CANVAS = {
  width: 1024 as const,
  height: 1024 as const,
  origin: { x: 512 as const, y: 900 as const },
  pixelsPerUnit: 420 as const,
  imageYAxis: "down" as const,
}

function clamp(value: number, min = 0, max = 1): number {
  return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : min
}

function hash(value: string): string {
  let result = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index)
    result = Math.imul(result, 16777619)
  }
  return (result >>> 0).toString(16).padStart(8, "0")
}

function canvasPoint(point: RigVec3): RigVec2 {
  return {
    x: CANVAS.origin.x + point.x * CANVAS.pixelsPerUnit,
    y: CANVAS.origin.y - point.y * CANVAS.pixelsPerUnit,
  }
}

function makePose(input: Omit<PlantRigOrganPose, "canvasPosition" | "canvasRotation">): PlantRigOrganPose {
  return {
    ...input,
    canvasPosition: canvasPoint(input.position),
    canvasRotation: -input.rotation,
  }
}

/**
 * Convert one immutable canonical biological snapshot into an explicit,
 * deterministic cut-out rig pose. Posture is an overrideable presentation axis:
 * it never mutates age, GDD, organ identity or phenology.
 */
export function evaluatePlantRigPose(
  state: CanonicalPlantState,
  posture: PlantPosture = state.growth.posture,
): PlantRigPose {
  // Requested posture is an absolute presentation state, not a delta from the
  // environment-derived source posture. Remove the source posture contribution
  // from the canonical stem lean before applying the requested posture.
  const postureDelta = POSTURE_LEVEL[posture]
  const stem = state.organs.stem
  const stemHeight = Math.max(stem.height, 0.001)
  const sourceLean = state.visualRig.stem?.lean ?? stem.lean
  const baseLean = sourceLean - state.growth.response.postureLean
  const effectiveLean = baseLean + postureDelta * 0.12
  const anchorAtRatio = (ratio: number, z = 0): RigVec3 => {
    const anchor = stemAnchorAt(stemHeight, effectiveLean, ratio, z)
    // The legacy lean coefficient produced sub-pixel differences between the
    // three requested postures. Add a smooth, height-weighted presentation bend
    // so posture reads at normal display size without translating the plant base.
    const normalizedHeight = clamp(ratio)
    const postureBend = postureDelta * 0.03 * Math.pow(normalizedHeight, 1.55)
    return { x: anchor.x + postureBend, y: anchor.y, z: anchor.z }
  }
  const anchorRecord = (anchorId: string, position: RigVec3) => ({ anchorId, position, canvasPosition: canvasPoint(position) })
  const anchors: PlantRigPose["anchors"] = [anchorRecord("plant.base", { x: 0, y: 0, z: 0 })]
  const organs: PlantRigOrganPose[] = []

  // Stem joints and segments use one shared centerline, so leaf attachments cannot drift away.
  stem.nodeHeights.forEach((height, index) => {
    const ratio = height / stemHeight
    anchors.push(anchorRecord(`stem.node.${String(index + 1).padStart(2, "0")}`, anchorAtRatio(ratio)))
  })

  let previousY = 0
  stem.internodes.forEach((length, index) => {
    const startY = previousY
    const endY = previousY + length
    previousY = endY
    const start = anchorAtRatio(startY / stemHeight)
    const end = anchorAtRatio(endY / stemHeight)
    const dx = end.x - start.x
    const dy = end.y - start.y
    const segmentLength = Math.hypot(dx, dy)
    const taperProgress = index / Math.max(1, stem.internodes.length - 1)
    const stemRadius = SUNFLOWER_MORPHOLOGY.stem.basalRadius * (1 - SUNFLOWER_MORPHOLOGY.stem.taper * taperProgress)
    organs.push(makePose({
      organId: `stem.segment.${String(index).padStart(2, "0")}`,
      organType: "stem-segment",
      attachmentId: index === 0 ? "plant.base" : `stem.node.${String(index).padStart(2, "0")}`,
      attachment: start,
      endAnchorId: `stem.node.${String(index + 1).padStart(2, "0")}`,
      endPosition: end,
      endCanvasPosition: canvasPoint(end),
      position: start,
      rotation: Math.atan2(dy, dx) + Math.PI / 2,
      scale: { x: stemRadius / SUNFLOWER_MORPHOLOGY.stem.basalRadius, y: segmentLength },
      opacity: 1,
      depth: 10 + index * 0.001,
      pivotRole: "base-center",
      occlusionGroup: "stem",
      channels: { segmentLength, startY, endY, stemRadius, taperProgress },
    }))
  })

  // Taproot laterals branch from explicit points along the taproot, not all from the crown.
  if (state.organs.roots) {
    const rootOrigin = { x: 0, y: 0, z: -0.02 }
    const tap = state.organs.roots.taproot
    organs.push(makePose({
      organId: "root.tap",
      organType: "root",
      attachmentId: "plant.base",
      attachment: rootOrigin,
      position: rootOrigin,
      rotation: -Math.PI / 2,
      scale: { x: tap.radius, y: tap.length },
      opacity: tap.visibility,
      depth: 1,
      pivotRole: "root-crown",
      occlusionGroup: "roots",
      channels: { visibility: tap.visibility, length: tap.length },
    }))
    state.organs.roots.laterals.forEach((root, index) => {
      const branchProgress = 0.18 + 0.72 * ((index + 1) / (state.organs.roots?.laterals.length ?? 1))
      const attachment = { x: 0, y: -tap.length * branchProgress, z: -0.018 + index * 0.0001 }
      const organId = `root.lateral.${String(root.id - 1).padStart(2, "0")}`
      const anchorId = `${organId}.attachment`
      anchors.push(anchorRecord(anchorId, attachment))
      organs.push(makePose({
        organId,
        organType: "root",
        attachmentId: anchorId,
        parentNodeId: "root.tap",
        attachment,
        position: attachment,
        rotation: Math.atan2(-Math.abs(Math.sin(root.angle)), Math.cos(root.angle)),
        scale: { x: root.radius, y: root.length },
        opacity: root.visibility,
        depth: 1.1 + index * 0.001,
        pivotRole: "root-crown",
        occlusionGroup: "roots",
        channels: { visibility: root.visibility, length: root.length, branchProgress },
      }))
    })
  }

  // The two cotyledons share a biological collar but have distinct cutout attachment anchors.
  const cotyledonAnchor = anchorAtRatio(0.13)
  anchors.push(anchorRecord("stem.cotyledon-collar", cotyledonAnchor))
  state.organs.cotyledons.forEach((cotyledon) => {
    const lateral = Math.sin(cotyledon.angle)
    const depthAxis = Math.cos(cotyledon.angle)
    const rotation = lateral >= 0 ? 0.48 : Math.PI - 0.48
    const attachment = {
      x: cotyledonAnchor.x + (lateral >= 0 ? 1 : -1) * 0.012,
      y: cotyledonAnchor.y,
      z: depthAxis * 0.018,
    }
    const organId = `cotyledon.${String(cotyledon.id).padStart(2, "0")}`
    const anchorId = `${organId}.attachment`
    anchors.push(anchorRecord(anchorId, attachment))
    organs.push(makePose({
      organId,
      organType: "cotyledon",
      attachmentId: anchorId,
      parentNodeId: "stem.cotyledon-collar",
      attachment,
      position: attachment,
      rotation,
      scale: { x: cotyledon.length, y: cotyledon.widthRatio },
      opacity: cotyledon.visibility,
      depth: 18 + depthAxis * 0.01,
      pivotRole: "petiole-base",
      occlusionGroup: "cotyledons",
      channels: { visibility: cotyledon.visibility, senescence: cotyledon.senescence },
    }))
  })

  // True leaves use their computed node-relative height, phyllotaxis and posture-adjusted droop.
  state.organs.leaves.forEach((leaf) => {
    const side = Math.sin(leaf.angle)
    const depthAxis = Math.cos(leaf.angle)
    const ratio = leaf.heightRatio
    const attachment = anchorAtRatio(ratio, depthAxis * 0.025 + leaf.node * 0.0002)
    const droop = clamp(leaf.droop + Math.max(0, -postureDelta) * 0.10 - Math.max(0, postureDelta) * 0.06, 0, 0.8)
    const spread = 0.28 + (1 - Math.abs(side)) * 0.36
    const rotation = side >= 0 ? spread - droop * 0.9 : Math.PI - spread + droop * 0.9
    const nodeId = `stem.node.${String(leaf.node).padStart(2, "0")}`
    anchors.push(anchorRecord(`leaf.${String(leaf.id).padStart(2, "0")}.attachment`, attachment))
    const turgor = clamp(leaf.turgor + postureDelta * 0.08)
    const geometry = createSunflowerLeafGeometry({
      length: leaf.length,
      widthRatio: leaf.widthRatio,
      petioleLength: leaf.petioleLength,
      unfold: leaf.unfold,
      senescence: leaf.senescence,
      node: leaf.node,
      turgor,
    })
    const postureWidth = 1 + postureDelta * 0.10
    const postureCurl = postureDelta * 0.018
    const deformedGeometry: LeafGeometry = {
      ...geometry,
      leftContour: geometry.leftContour.map((point) => ({ x: point.x, y: point.y * postureWidth + point.x * postureCurl })),
      rightContour: geometry.rightContour.map((point) => ({ x: point.x, y: point.y * postureWidth + point.x * postureCurl })),
      centerline: geometry.centerline.map((point) => ({ x: point.x, y: point.y + point.x * postureCurl })),
    }
    organs.push({
      ...makePose({
        organId: `leaf.${String(leaf.id).padStart(2, "0")}`,
        organType: "leaf",
        attachmentId: `leaf.${String(leaf.id).padStart(2, "0")}.attachment`,
        parentNodeId: nodeId,
        attachment,
        position: attachment,
        rotation,
        scale: { x: 1, y: 1 },
        opacity: leaf.visibility,
        depth: 20 + depthAxis * 0.02 + leaf.node * 0.0001,
        pivotRole: "petiole-base",
        occlusionGroup: `leaf-whorl.${String(leaf.node).padStart(2, "0")}`,
        channels: {
          visibility: leaf.visibility,
          unfold: leaf.unfold,
          length: leaf.length,
          petioleLength: leaf.petioleLength,
          widthRatio: leaf.widthRatio,
          maximumWidth: geometry.maximumWidth,
          droop,
          turgor,
          senescence: leaf.senescence,
          phyllotaxisAngle: leaf.angle,
          projectedSide: side,
          depthAxis,
          postureWidth,
          postureCurl,
        },
      }),
      geometry: deformedGeometry,
    })
  })

  const flower = state.organs.flower
  const flowerAnchor = anchorAtRatio(1, 0.04)
  anchors.push(anchorRecord("flower.head.peduncle", flowerAnchor))
  if (flower) {
    const headScale = flower.scale * (0.15 + 0.85 * flower.budScale) * (1 + flower.openness * 0.18)
    const headDroop = clamp(flower.headDroop + Math.max(0, -postureDelta) * 0.09 - Math.max(0, postureDelta) * 0.05)
    const headPosition = { ...flowerAnchor, x: flowerAnchor.x + headDroop * 0.04, y: flowerAnchor.y + headScale * 0.12 }
    anchors.push(anchorRecord("flower.head.center", headPosition))
    organs.push(makePose({
      organId: "flower.head",
      organType: "flower-head",
      attachmentId: "flower.head.peduncle",
      attachment: flowerAnchor,
      position: flowerAnchor,
      rotation: -headDroop * 0.7,
      scale: { x: headScale, y: headScale },
      opacity: flower.visibility,
      depth: 40,
      pivotRole: "peduncle-base",
      occlusionGroup: "flower-head",
      channels: {
        visibility: flower.visibility,
        budScale: flower.budScale,
        openness: flower.openness,
        senescence: flower.senescence,
        headDroop,
        receptacleScale: flower.receptacleScale,
        bractScale: flower.bractScale,
        colorHue: flower.colorHue,
        colorSaturation: flower.colorSaturation,
        rayFloretScale: flower.rayFloretScale,
        rayFloretCount: flower.rayFloretCount,
        rayFloretAbscission: flower.rayFloretAbscission,
        anthesisProgress: flower.anthesisProgress,
        discMaturity: flower.discMaturity,
        seedFill: flower.seedFill,
      },
    }))
    organs.push(makePose({
      organId: "flower.bracts",
      organType: "bract",
      attachmentId: "flower.head.peduncle",
      attachment: flowerAnchor,
      position: flowerAnchor,
      rotation: -headDroop * 0.42,
      scale: { x: headScale * flower.bractScale, y: headScale * flower.bractScale },
      opacity: flower.visibility,
      depth: 41,
      pivotRole: "peduncle-base",
      occlusionGroup: "flower-bracts",
      channels: { visibility: flower.visibility, bractScale: flower.bractScale },
    }))

    const rayCount = flower.rayFloretCount
    for (let index = 0; index < rayCount; index += 1) {
      const angle = (index / rayCount) * Math.PI * 2
      const radial = headScale * (0.28 + flower.openness * 0.2)
      const position = {
        x: headPosition.x + Math.cos(angle) * radial,
        y: headPosition.y + Math.sin(angle) * radial,
        z: headPosition.z + 0.006,
      }
      organs.push(makePose({
        organId: `flower.ray.${String(index).padStart(2, "0")}`,
        organType: "ray-floret",
        attachmentId: "flower.head.center",
        attachment: headPosition,
        position,
        rotation: angle + Math.PI / 2 - headDroop * 0.2,
        scale: { x: flower.rayFloretScale, y: 0.42 + flower.openness * 0.58 },
        opacity: flower.visibility * (1 - flower.rayFloretAbscission),
        depth: 42 + Math.sin(angle) * 0.001,
        pivotRole: "organ-center",
        occlusionGroup: "flower-rays",
        channels: { anthesis: flower.anthesisProgress, abscission: flower.rayFloretAbscission, openness: flower.openness },
      }))
    }

    state.organs.discFlorets.forEach((floret) => {
      const position = {
        x: headPosition.x + floret.x * headScale,
        y: headPosition.y + floret.y * headScale,
        z: headPosition.z + 0.012 + floret.radial * 0.001,
      }
      organs.push(makePose({
        organId: `flower.disc.${String(floret.id).padStart(3, "0")}`,
        organType: "disc-floret",
        attachmentId: "flower.head.center",
        attachment: headPosition,
        position,
        rotation: floret.angle,
        scale: { x: floret.sizeVariation * 0.08, y: floret.sizeVariation * 0.08 },
        opacity: floret.visibility,
        depth: 43 + floret.radial * 0.001,
        pivotRole: "organ-center",
        occlusionGroup: "flower-disc",
        channels: { anthesis: floret.anthesis, maturity: floret.maturity, seedFill: floret.seedFill, radial: floret.radial },
      }))
    })
  }

  organs.sort((a, b) => a.depth - b.depth || a.organId.localeCompare(b.organId))
  const occlusionOrder = organs.map((organ) => organ.organId)
  const payload = {
    schemaVersion: 1 as const,
    speciesId: "helianthus-annuus" as const,
    seed: state.seed,
    ageDays: state.growth.ageDays,
    biologicalAgeDays: state.growth.biologicalAgeDays,
    thermalTimeGdd: state.growth.thermalTimeGdd,
    phenologyStage: state.growth.stage,
    referenceProfileId: state.referenceProfileId,
    phenologyStatus: state.phenologyStatus,
    keyframe: state.keyframe,
    sourcePosture: state.growth.posture,
    posture,
    postureDelta,
    coordinateSpace: "plant-local-y-up" as const,
    canvas: CANVAS,
    anchors,
    organs,
    occlusionOrder,
    stateHash: state.stateHash,
  }
  return { ...payload, poseHash: hash(JSON.stringify(payload)) }
}
