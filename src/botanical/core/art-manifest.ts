import type { PlantPosture } from "../../../lib/product-contract.ts"
import type { PlantRigPose } from "./rig-pose.ts"

export interface ArtAssetManifest {
  manifestSchemaVersion: 1
  speciesId: "helianthus-annuus"
  sourceArtworkId: string
  canvas: { width: number; height: number }
  stageCheckpoint: string
  posture: PlantPosture
  assets: ArtAssetManifestEntry[]
}

export interface ArtAssetManifestEntry {
  assetId: string
  organIds: string[]
  fileName: string
  sourceBounds: { x: number; y: number; width: number; height: number }
  cropOrigin: { x: number; y: number }
  pivot: { x: number; y: number; space: "asset-local-pixels" }
  attachmentId: string
  parentNodeId?: string
  depth: number
  occlusionGroup: string
  reviewStatus: "needs-review" | "approved" | "rejected"
}

export interface ArtManifestIssue {
  code:
    | "CANVAS_MISMATCH"
    | "DUPLICATE_ASSET_ID"
    | "DUPLICATE_ORGAN_MAPPING"
    | "UNKNOWN_ORGAN"
    | "UNKNOWN_ATTACHMENT"
    | "UNKNOWN_PARENT_NODE"
    | "INVALID_BOUNDS"
    | "CROP_ORIGIN_MISMATCH"
    | "INVALID_PIVOT"
    | "DEPTH_MISMATCH"
    | "OCCLUSION_MISMATCH"
    | "POSTURE_MISMATCH"
    | "EMPTY_ORGAN_MAPPING"
    | "MISSING_ORGAN_ASSET"
  path: string
  message: string
}

/**
 * Validate Figmake's measured cutout manifest against an exact exported rig pose.
 * This catches registration mistakes before the renderer attempts to attach artwork.
 */
export function validateArtAssetManifest(
  manifest: ArtAssetManifest,
  pose: PlantRigPose,
  options: { requireCompleteCoverage?: boolean } = {},
): ArtManifestIssue[] {
  const issues: ArtManifestIssue[] = []
  const issue = (code: ArtManifestIssue["code"], path: string, message: string) => {
    issues.push({ code, path, message })
  }

  if (manifest.canvas.width !== pose.canvas.width || manifest.canvas.height !== pose.canvas.height) {
    issue("CANVAS_MISMATCH", "canvas", "Manifest canvas must match the rig pose canvas exactly.")
  }
  if (manifest.posture !== pose.posture) {
    issue("POSTURE_MISMATCH", "posture", "Manifest posture must match the rig pose being validated.")
  }

  const organById = new Map(pose.organs.map((organ) => [organ.organId, organ]))
  const anchorIds = new Set(pose.anchors.map((anchor) => anchor.anchorId))
  const assetIds = new Set<string>()
  const mappedOrgans = new Set<string>()

  manifest.assets.forEach((asset, index) => {
    const path = `assets[${index}]`
    if (assetIds.has(asset.assetId)) {
      issue("DUPLICATE_ASSET_ID", `${path}.assetId`, `Asset ID ${asset.assetId} is duplicated.`)
    }
    assetIds.add(asset.assetId)

    if (asset.organIds.length === 0) {
      issue("EMPTY_ORGAN_MAPPING", `${path}.organIds`, "Each cutout asset must map to at least one stable organ ID.")
    }

    const mapped = asset.organIds.map((organId) => {
      if (mappedOrgans.has(organId)) {
        issue("DUPLICATE_ORGAN_MAPPING", `${path}.organIds`, `Organ ${organId} is mapped by more than one asset.`)
      }
      mappedOrgans.add(organId)
      const organ = organById.get(organId)
      if (!organ) issue("UNKNOWN_ORGAN", `${path}.organIds`, `Organ ${organId} does not exist in this rig pose.`)
      return organ
    }).filter((organ) => organ !== undefined)

    if (!anchorIds.has(asset.attachmentId)) {
      issue("UNKNOWN_ATTACHMENT", `${path}.attachmentId`, `Attachment anchor ${asset.attachmentId} does not exist in this rig pose.`)
    }
    if (asset.parentNodeId && !anchorIds.has(asset.parentNodeId) && !organById.has(asset.parentNodeId)) {
      issue("UNKNOWN_PARENT_NODE", `${path}.parentNodeId`, `Parent node or parent organ ${asset.parentNodeId} does not exist in this rig pose.`)
    }

    const bounds = asset.sourceBounds
    const validBounds = [bounds.x, bounds.y, bounds.width, bounds.height].every(Number.isFinite)
      && bounds.x >= 0 && bounds.y >= 0 && bounds.width > 0 && bounds.height > 0
      && bounds.x + bounds.width <= manifest.canvas.width
      && bounds.y + bounds.height <= manifest.canvas.height
    if (!validBounds) {
      issue("INVALID_BOUNDS", `${path}.sourceBounds`, "Source bounds must be finite, positive and fully inside the source canvas.")
    }

    if (asset.cropOrigin.x !== bounds.x || asset.cropOrigin.y !== bounds.y) {
      issue("CROP_ORIGIN_MISMATCH", `${path}.cropOrigin`, "Crop origin must preserve the source-canvas registration of sourceBounds.")
    }

    const pivotValid = Number.isFinite(asset.pivot.x) && Number.isFinite(asset.pivot.y)
      && asset.pivot.x >= 0 && asset.pivot.y >= 0
      && asset.pivot.x <= bounds.width && asset.pivot.y <= bounds.height
      && asset.pivot.space === "asset-local-pixels"
    if (!pivotValid) {
      issue("INVALID_PIVOT", `${path}.pivot`, "Pivot must be finite, inside the cropped asset bounds and expressed in asset-local pixels.")
    }

    for (const organ of mapped) {
      const depthTolerance = asset.organIds.length > 1 ? 0.01 : 0.000001
      if (Math.abs(organ.depth - asset.depth) > depthTolerance) {
        issue("DEPTH_MISMATCH", `${path}.depth`, `Asset depth does not match rig depth for organ ${organ.organId} within the allowed cluster tolerance.`)
      }
      if (organ.occlusionGroup !== asset.occlusionGroup) {
        issue("OCCLUSION_MISMATCH", `${path}.occlusionGroup`, `Asset occlusion group does not match rig organ ${organ.organId}.`)
      }
      if (organ.attachmentId !== asset.attachmentId) {
        issue("UNKNOWN_ATTACHMENT", `${path}.attachmentId`, `Asset attachment does not match rig attachment for organ ${organ.organId}.`)
      }
      if (asset.parentNodeId && organ.parentNodeId && organ.parentNodeId !== asset.parentNodeId) {
        issue("UNKNOWN_PARENT_NODE", `${path}.parentNodeId`, `Asset parent node does not match rig parent for organ ${organ.organId}.`)
      }
    }
  })

  if (options.requireCompleteCoverage) {
    for (const organ of pose.organs) {
      if (!mappedOrgans.has(organ.organId)) {
        issue("MISSING_ORGAN_ASSET", "assets", `Rig organ ${organ.organId} has no Figmake asset mapping.`)
      }
    }
  }

  return issues
}
