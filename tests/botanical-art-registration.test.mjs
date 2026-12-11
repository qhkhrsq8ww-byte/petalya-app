import test from "node:test"
import assert from "node:assert/strict"
import { transformSourceArtPoint, validateSourceArtRegistration } from "../src/botanical/core/art-registration.ts"

test("source-art registration uses a uniform similarity transform", () => {
  const transform = {
    type: "uniform-similarity",
    scale: 2,
    rotationRad: 0,
    translation: { x: 10, y: 20 },
  }
  assert.deepEqual(transformSourceArtPoint({ x: 3, y: 4 }, transform), { x: 16, y: 28 })
})

test("source-art registration checks fit and validation landmarks against exact rig anchors", () => {
  const registration = {
    schemaVersion: 1,
    sourceArtworkId: "fixture",
    sourceCanvas: { width: 100, height: 100 },
    rigCanvas: { width: 1024, height: 1024 },
    calibrationPose: { gdd: 1749, posture: "poised" },
    transform: {
      type: "uniform-similarity",
      scale: 2,
      rotationRad: 0,
      translation: { x: 10, y: 20 },
    },
    landmarks: [
      { id: "base", source: { x: 0, y: 0 }, targetAnchorId: "plant.base", role: "fit" },
      { id: "head", source: { x: 10, y: 10 }, targetAnchorId: "flower.head.peduncle", role: "fit" },
      { id: "stem-check", source: { x: 5, y: 5 }, targetAnchorId: "stem.node.01", role: "validation", tolerancePx: 1 },
    ],
    unmappedStructure: [{ id: "lateral-branch", status: "missing" }],
  }
  const pose = {
    thermalTimeGdd: 1749,
    posture: "poised",
    canvas: { width: 1024, height: 1024 },
    anchors: [
      { anchorId: "plant.base", canvasPosition: { x: 10, y: 20 } },
      { anchorId: "flower.head.peduncle", canvasPosition: { x: 30, y: 40 } },
      { anchorId: "stem.node.01", canvasPosition: { x: 20, y: 30 } },
    ],
  }
  const report = validateSourceArtRegistration(registration, pose)
  assert.equal(report.status, "partial")
  assert.deepEqual(report.issues, [])
  assert.equal(report.landmarkResiduals.length, 3)
  assert.equal(report.unmappedStructure[0].id, "lateral-branch")
})

test("source-art registration rejects a landmark outside its tolerance", () => {
  const registration = {
    schemaVersion: 1,
    sourceArtworkId: "fixture",
    sourceCanvas: { width: 100, height: 100 },
    rigCanvas: { width: 1024, height: 1024 },
    calibrationPose: { gdd: 1749, posture: "poised" },
    transform: {
      type: "uniform-similarity",
      scale: 1,
      rotationRad: 0,
      translation: { x: 0, y: 0 },
    },
    landmarks: [
      { id: "base", source: { x: 0, y: 0 }, targetAnchorId: "plant.base", role: "fit" },
      { id: "head", source: { x: 10, y: 0 }, targetAnchorId: "flower.head.peduncle", role: "fit" },
      { id: "stem-check", source: { x: 5, y: 5 }, targetAnchorId: "stem.node.01", role: "validation", tolerancePx: 2 },
    ],
  }
  const pose = {
    thermalTimeGdd: 1749,
    posture: "poised",
    canvas: { width: 1024, height: 1024 },
    anchors: [
      { anchorId: "plant.base", canvasPosition: { x: 0, y: 0 } },
      { anchorId: "flower.head.peduncle", canvasPosition: { x: 10, y: 0 } },
      { anchorId: "stem.node.01", canvasPosition: { x: 20, y: 20 } },
    ],
  }
  const report = validateSourceArtRegistration(registration, pose)
  assert.equal(report.status, "fail")
  assert.ok(report.issues.some(issue => issue.code === "LANDMARK_OUT_OF_TOLERANCE"))
})


test("source-art registration rejects measured landmarks outside the original source canvas", () => {
  const registration = {
    schemaVersion: 1,
    sourceArtworkId: "fixture",
    sourceCanvas: { width: 100, height: 80 },
    rigCanvas: { width: 1024, height: 1024 },
    calibrationPose: { gdd: 1749, posture: "poised" },
    transform: {
      type: "uniform-similarity",
      scale: 1,
      rotationRad: 0,
      translation: { x: 0, y: 0 },
    },
    landmarks: [
      { id: "base", source: { x: 0, y: 80 }, targetAnchorId: "plant.base", role: "fit" },
      { id: "head", source: { x: 110, y: 20 }, targetAnchorId: "flower.head.peduncle", role: "fit" },
    ],
  }
  const pose = {
    thermalTimeGdd: 1749,
    posture: "poised",
    canvas: { width: 1024, height: 1024 },
    anchors: [
      { anchorId: "plant.base", canvasPosition: { x: 0, y: 80 } },
      { anchorId: "flower.head.peduncle", canvasPosition: { x: 110, y: 20 } },
    ],
  }
  const report = validateSourceArtRegistration(registration, pose)
  assert.equal(report.status, "fail")
  assert.ok(report.issues.some(issue => issue.code === "SOURCE_LANDMARK_OUT_OF_BOUNDS" && issue.landmarkId === "head"))
  assert.equal(report.landmarkResiduals.length, 1)
})
