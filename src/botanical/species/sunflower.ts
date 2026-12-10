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
