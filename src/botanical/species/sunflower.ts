import type { SpeciesDefinition } from "./definition.ts"

/** Species-specific morphology parameters for Helianthus annuus (common sunflower).
 * Values are normalized prototype controls and must be calibrated against botanical references.
 */
export const SUNFLOWER_MORPHOLOGY = {
  phyllotaxis: { divergenceDegrees: 137.5, phaseJitterRadians: 0.12 },
  stem: { baseHeight: 0.35, growthHeight: 1.35, internodeCount: 12, basalRadius: 0.032, taper: 0.48 },
  leaf: {
    count: 12,
    firstNodeAge: 8,
    nodeIntervalDays: 2.35,
    unfoldDays: 4.8,
    minLength: 0.26,
    maxLength: 0.50,
    lowerNodeScale: 0.78,
    upperNodeScale: 0.82,
    matureDroop: 0.12,
  },
  capitulum: { initiationDay: 29, rayFlorets: 42, discFlorets: 420, budRadius: 0.12 },
} as const


/**
 * Species-level engine definition. The 80-day timeline is retained only as a
 * lab fixture; product timing remains 35 virtual / 85 natural-reference days.
 * Stage boundaries are the current lab calibration and must not be silently
 * interpreted as approved product day boundaries.
 */
export const SUNFLOWER_SPECIES = {
  id: "helianthus-annuus",
  version: "1.0.0",
  lifeform: "annual",
  lifecycle: {
    labFixtureDays: 80,
    virtualCycleDays: 35,
    naturalReferenceDays: 85,
    cycleEndRule: "seed",
  },
  phenology: {
    emergenceStartDay: 1, emergenceDurationDays: 4,
    vegetativeStartDay: 3, vegetativeDurationDays: 38,
    budStartDay: 29, budDurationDays: 27,
    bloomStartDay: 54, bloomDurationDays: 12,
    fadeStartDay: 77, fadeDurationDays: 5,
    senescenceStartOffsetDays: 1, senescenceDurationDays: 4,
    leafCountStartDay: 9, leafCountBase: 2, leafCountMax: 12,
  },
  stages: [
    { id: "germination", startDay: 0, endDay: 7 },
    { id: "seedling", startDay: 7, endDay: 26 },
    { id: "budding", startDay: 26, endDay: 56 },
    { id: "blooming", startDay: 56, endDay: 76 },
    { id: "fading", startDay: 76, endDay: 80 },
  ],
  organArchetypes: ["herbaceous-stem", "alternate-leaves", "taproot-system", "capitulum"],
  morphology: SUNFLOWER_MORPHOLOGY,
} as const satisfies SpeciesDefinition<typeof SUNFLOWER_MORPHOLOGY>
