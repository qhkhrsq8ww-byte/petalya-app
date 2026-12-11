import type { PlantRigPose, RigVec2 } from "./rig-pose.ts"

export interface SourceArtRegistration {
  schemaVersion: 1
  sourceArtworkId: string
  sourceCanvas: { width: number; height: number }
  rigCanvas: { width: number; height: number }
  calibrationPose: { gdd: number; posture: PlantRigPose["posture"] }
  transform: {
    type: "uniform-similarity"
    scale: number
    rotationRad: number
    translation: RigVec2
  }
  landmarks: Array<{
    id: string
    source: RigVec2
    targetAnchorId: string
    role: "fit" | "validation"
    tolerancePx?: number
  }>
  unmappedStructure?: Array<{ id: string; status: string }>
}

export interface SourceArtRegistrationIssue {
  code: "INVALID_TRANSFORM" | "CANVAS_MISMATCH" | "POSE_MISMATCH" | "UNKNOWN_ANCHOR" | "LANDMARK_OUT_OF_TOLERANCE" | "NO_FIT_LANDMARKS" | "INVALID_LANDMARK" | "SOURCE_LANDMARK_OUT_OF_BOUNDS"
  landmarkId?: string
  message: string
}

export interface SourceArtRegistrationReport {
  issues: SourceArtRegistrationIssue[]
  landmarkResiduals: Array<{ landmarkId: string; anchorId: string; residualPx: number; role: "fit" | "validation" }>
  unmappedStructure: Array<{ id: string; status: string }>
  status: "pass" | "partial" | "fail"
}

/** Apply one uniform source-art-to-rig transform; never stretch X/Y independently. */
export function transformSourceArtPoint(
  point: RigVec2,
  transform: SourceArtRegistration["transform"],
): RigVec2 {
  const cosine = Math.cos(transform.rotationRad)
  const sine = Math.sin(transform.rotationRad)
  return {
    x: transform.scale * (cosine * point.x - sine * point.y) + transform.translation.x,
    y: transform.scale * (sine * point.x + cosine * point.y) + transform.translation.y,
  }
}

/**
 * Validate measured source-art landmarks against one exact rig pose.
 * A partial result is intentional when the source illustration contains organs
 * that the current botanical topology does not yet model.
 */
export function validateSourceArtRegistration(
  registration: SourceArtRegistration,
  pose: PlantRigPose,
): SourceArtRegistrationReport {
  const issues: SourceArtRegistrationIssue[] = []
  const fail = (code: SourceArtRegistrationIssue["code"], message: string, landmarkId?: string) => {
    issues.push({ code, message, ...(landmarkId ? { landmarkId } : {}) })
  }
  const transform = registration.transform
  if (transform.type !== "uniform-similarity"
    || !Number.isFinite(registration.sourceCanvas.width) || registration.sourceCanvas.width <= 0
    || !Number.isFinite(registration.sourceCanvas.height) || registration.sourceCanvas.height <= 0
    || !Number.isFinite(transform.scale) || transform.scale <= 0
    || !Number.isFinite(transform.rotationRad)
    || !Number.isFinite(transform.translation.x)
    || !Number.isFinite(transform.translation.y)) {
    fail("INVALID_TRANSFORM", "Registration transform must contain finite values and a positive uniform scale.")
  }
  if (registration.rigCanvas.width !== pose.canvas.width || registration.rigCanvas.height !== pose.canvas.height) {
    fail("CANVAS_MISMATCH", "Registration rig canvas must match the selected rig pose canvas.")
  }
  if (registration.calibrationPose.gdd !== pose.thermalTimeGdd || registration.calibrationPose.posture !== pose.posture) {
    fail("POSE_MISMATCH", "Registration must be checked against its exact GDD and posture.")
  }

  const anchors = new Map(pose.anchors.map((anchor) => [anchor.anchorId, anchor.canvasPosition]))
  const landmarkResiduals: SourceArtRegistrationReport["landmarkResiduals"] = []
  let fitCount = 0
  for (const landmark of registration.landmarks) {
    if (landmark.role !== "fit" && landmark.role !== "validation") {
      fail("INVALID_LANDMARK", `Landmark ${landmark.id} has an unsupported role.`, landmark.id)
      continue
    }
    if (!Number.isFinite(landmark.source.x) || !Number.isFinite(landmark.source.y)) {
      fail("INVALID_LANDMARK", `Landmark ${landmark.id} must have finite source coordinates.`, landmark.id)
      continue
    }
    if (landmark.source.x < 0 || landmark.source.y < 0
      || landmark.source.x > registration.sourceCanvas.width
      || landmark.source.y > registration.sourceCanvas.height) {
      fail("SOURCE_LANDMARK_OUT_OF_BOUNDS", `Landmark ${landmark.id} lies outside the original source canvas.`, landmark.id)
      continue
    }
    if (landmark.role === "fit") fitCount += 1
    const target = anchors.get(landmark.targetAnchorId)
    if (!target) {
      fail("UNKNOWN_ANCHOR", `Target anchor ${landmark.targetAnchorId} does not exist in this rig pose.`, landmark.id)
      continue
    }
    const projected = transformSourceArtPoint(landmark.source, transform)
    const residualPx = Math.hypot(projected.x - target.x, projected.y - target.y)
    landmarkResiduals.push({ landmarkId: landmark.id, anchorId: landmark.targetAnchorId, residualPx, role: landmark.role })
    const tolerance = landmark.tolerancePx ?? (landmark.role === "fit" ? 1 : 10)
    if (residualPx > tolerance) {
      fail("LANDMARK_OUT_OF_TOLERANCE", `${landmark.id} residual ${residualPx.toFixed(2)}px exceeds ${tolerance}px.`, landmark.id)
    }
  }
  if (fitCount < 2) fail("NO_FIT_LANDMARKS", "At least two fit landmarks are required for a calibrated similarity transform.")

  const unmappedStructure = registration.unmappedStructure ?? []
  return {
    issues,
    landmarkResiduals,
    unmappedStructure,
    status: issues.length > 0 ? "fail" : unmappedStructure.length > 0 ? "partial" : "pass",
  }
}
