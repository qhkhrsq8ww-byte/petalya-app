/** Species-specific morphology parameters for Helianthus annuus (common sunflower).
 * Values are normalized prototype controls and must be calibrated against botanical references.
 */
export const SUNFLOWER_MORPHOLOGY = {
  phyllotaxis: { divergenceDegrees: 137.5, phaseJitterRadians: 0.12 },
  stem: { baseHeight: 0.35, growthHeight: 1.35, internodeCount: 12, basalRadius: 0.032, taper: 0.48 },
  leaf: {
    count: 12,
    firstNodeAge: 20,
    nodeIntervalDays: 4.5,
    unfoldDays: 8,
    minLength: 0.26,
    maxLength: 0.50,
    lowerNodeScale: 0.78,
    upperNodeScale: 0.82,
    matureDroop: 0.12,
  },
  capitulum: { initiationDay: 46, rayFlorets: 42, discFlorets: 420, budRadius: 0.12 },
} as const


/** Provenance audit for the selected regional natural-reference profile. */
export const SUNFLOWER_PARAMETER_PROVENANCE = {
  species: "Helianthus annuus",
  profileId: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1",
  overallStatus: "regional-reference-not-universal",
  references: [
    {
      id: "schneiter-miller-1981",
      title: "Description of Sunflower Growth Stages",
      citation: "Schneiter, A.A. & Miller, J.F. (1981), Crop Science 21:901-903",
      doi: "10.2135/cropsci1981.0011183X002100060024x",
      url: "https://doi.org/10.2135/cropsci1981.0011183X002100060024x",
      claim: "Morphological definitions of VE, V and R1-R9; R5 substages track the proportion of the disc area flowering.",
      conditions: "Stage classification framework; it does not define universal calendar dates.",
      uncertainty: "Stage definitions are established; timing varies with genotype and environment.",
      status: "literature-stage-definition",
    },
    {
      id: "ndsu-sunflower-guide",
      title: "NDSU Sunflower Production Guide (A1995)",
      url: "https://www.ndsu.edu/agriculture/extension/publications/sunflower-production-guide",
      claim: "Regional planting-to-stage examples and GDD guidance; notes genetic background and growing-season conditions affect development.",
      conditions: "North Dakota regional reference; base temperature 44°F; calendar days are regional examples.",
      uncertainty: "Not a universal cultivar schedule and not directly transferable to other climates.",
      status: "regional-calendar-reference",
    },
  ],
  parameters: [
    { parameter: "phenology.VE", currentValue: 10, source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage example", uncertainty: "Cultivar and conditions vary", status: "regional-reference" },
    { parameter: "phenology.V4", currentValue: 20, source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage example", uncertainty: "Leaf stage is morphological; calendar timing varies", status: "regional-reference" },
    { parameter: "phenology.V8", currentValue: 28, source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage example", uncertainty: "Leaf stage is morphological; calendar timing varies", status: "regional-reference" },
    { parameter: "phenology.R1", currentValue: 46, source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage example", uncertainty: "Not a universal bud initiation date", status: "regional-reference" },
    { parameter: "phenology.R2-R6", currentValue: [61, 67, 71, 73, 77, 84], source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage examples", uncertainty: "Calendar examples are not transferable constants", status: "regional-reference" },
    { parameter: "phenology.R7-R9", currentValue: [86, 104, 119], source: "ndsu-sunflower-guide", conditions: "North Dakota regional planting-to-stage examples", uncertainty: "Maturity timing varies with genotype and season", status: "regional-reference" },
    { parameter: "phenology.GDD.VE-R9", currentValue: [206, 347, 487, 627, 767, 908, 1048, 1188, 1328, 1469, 1609, 1749, 1889, 2030, 2170, 2310], source: "ndsu-sunflower-guide", conditions: "Accumulated GDD from planting, base 44°F / 6.7°C, North Dakota regional reference", uncertainty: "Regional averages; local cultivar and temperature regime shift actual thresholds", status: "regional-reference" },
    { parameter: "leaf.geometry", currentValue: "normalized art-direction controls", source: null, conditions: "Renderer units", uncertainty: "Not a measured cultivar morphology dataset", status: "art-direction-only" },
    { parameter: "stem.geometry", currentValue: "normalized art-direction controls", source: null, conditions: "Renderer units", uncertainty: "Not a measured cultivar morphology dataset", status: "art-direction-only" },
  ],
} as const


/** Regional natural-reference profile, not a universal cultivar calendar. */
export const SUNFLOWER_NATURAL_REFERENCE = {
  id: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1",
  region: "North Dakota, USA",
  timeBasis: "calendar-days-after-planting",
  referenceDays: {
    VE: 10, V4: 20, V8: 28, V12: 34, V16: 38, V20: 44,
    R1: 46, R2: 61, R3: 67, R4: 71, R5_1: 73, R5_5: 77,
    R6: 84, R7: 86, R8: 104, R9: 119,
  },
  referenceGdd: {
    VE: 206, V4: 347, V8: 487, V12: 627, V16: 767, V20: 908,
    R1: 1048, R2: 1188, R3: 1328, R4: 1469, R5_1: 1609, R5_5: 1749,
    R6: 1889, R7: 2030, R8: 2170, R9: 2310,
  },
  keyframeDays: [0, 10, 20, 28, 46, 71, 86, 104],
  keyframeGdd: [0, 206, 347, 487, 1048, 1469, 2030, 2170],
  totalReferenceDays: 119,
  gddBaseFahrenheit: 44,
  gddBaseCelsius: 6.7,
  status: "regional-reference-not-universal",
} as const
