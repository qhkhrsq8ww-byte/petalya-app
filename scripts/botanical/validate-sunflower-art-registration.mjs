#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { validateSourceArtRegistration } from "../../src/botanical/core/art-registration.ts"

const [bundlePath, registrationPath] = process.argv.slice(2)
if (!bundlePath || !registrationPath) {
  console.error("Usage: node --experimental-strip-types scripts/botanical/validate-sunflower-art-registration.mjs <rig-poses.json> <registration.json>")
  process.exit(2)
}

const bundle = JSON.parse(readFileSync(bundlePath, "utf8"))
const registration = JSON.parse(readFileSync(registrationPath, "utf8"))
const sample = bundle.poses.find((item) => item.gdd === registration.calibrationPose.gdd && item.posture === registration.calibrationPose.posture)
if (!sample) {
  console.error("Calibration pose not found in rig bundle.")
  process.exit(1)
}

const report = validateSourceArtRegistration(registration, sample.pose)
console.log(JSON.stringify({
  sourceArtworkId: registration.sourceArtworkId,
  calibrationPose: registration.calibrationPose,
  status: report.status,
  landmarkResiduals: report.landmarkResiduals,
  unmappedStructure: report.unmappedStructure,
  issues: report.issues,
}, null, 2))

if (report.status === "fail") process.exit(1)
if (report.status === "partial") {
  console.warn("Registration is calibrated, but the source artwork contains structure not represented by the current rig. Do not approve production reconstruction.")
}
