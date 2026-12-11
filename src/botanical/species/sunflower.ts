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


/**
 * Provenance audit for the current research fixture.
 * Stage definitions are literature-backed; the numeric day windows and geometry
 * below are not calibrated to a cultivar or growing environment.
 */
export const SUNFLOWER_PARAMETER_PROVENANCE = {
  species: "Helianthus annuus",
  fixtureId: "sunflower-lab-80d-demo-v1",
  overallStatus: "demo-unvalidated",
  references: [
    {
      id: "schneiter-miller-1981",
      title: "Description of Sunflower Growth Stages",
      citation: "Schneiter, A.A. & Miller, J.F. (1981), Crop Science 21:901-903",
      doi: "10.2135/cropsci1981.0011183X002100060024x",
      url: "https://doi.org/10.2135/cropsci1981.0011183X002100060024x",
      claim: "Morphological definitions of VE, V, R1-R9 growth stages; R5 substages track proportion of disc area flowering.",
      conditions: "A stage classification framework; not a universal calendar-day schedule.",
      uncertainty: "Stage definitions are established; timing remains genotype- and environment-dependent.",
      status: "literature-stage-definition",
    },
    {
      id: "ndsu-sunflower-guide",
      title: "NDSU Sunflower Production Guide (A1995)",
      url: "https://www.ndsu.edu/agriculture/extension/publications/sunflower-production-guide",
      claim: "Regional GDD and planting-to-stage examples; guide notes genetic background and growing-season environment affect development.",
      conditions: "North Dakota regional agronomic reference; GDD base 44°F; calendar days are illustrative regional averages.",
      uncertainty: "Not transferable as fixed dates to an unspecified cultivar, location or climate.",
      status: "regional-reference",
    },
  ],
  parameters: [
    { parameter: "growth.emergence", currentCurve: "smoothstep((biologicalAgeDays - 1) / 4)", source: null, conditions: "Unspecified lab fixture", uncertainty: "No cultivar/location calibration", status: "demo-only" },
    { parameter: "growth.vegetative", currentCurve: "smoothstep((biologicalAgeDays - 3) / 38)", source: null, conditions: "Unspecified lab fixture", uncertainty: "True-leaf count thresholds not linked to age curve", status: "demo-only" },
    { parameter: "growth.bud", currentCurve: "smoothstep((biologicalAgeDays - 29) / 27)", source: null, conditions: "Unspecified lab fixture", uncertainty: "Day 29 is not a universal R1 date", status: "demo-only" },
    { parameter: "growth.anthesis", currentCurve: "smoothstep((biologicalAgeDays - 54) / 12)", source: null, conditions: "Unspecified lab fixture", uncertainty: "Not calibrated to R4/R5 or disc flowering fraction", status: "demo-only" },
    { parameter: "growth.senescence", currentCurve: "fadingStart derived from demo floweringDurationDays", source: null, conditions: "Unspecified lab fixture", uncertainty: "Not calibrated to R6-R9 or physiological maturity", status: "demo-only" },
    { parameter: "leaf.firstNodeAge", currentValue: 8, source: null, conditions: "Normalized lab days", uncertainty: "Organ emergence timing needs cultivar and environmental evidence", status: "demo-only" },
    { parameter: "leaf.nodeIntervalDays", currentValue: 2.35, source: null, conditions: "Normalized lab days", uncertainty: "Not validated against leaf appearance rate / phyllochron", status: "demo-only" },
    { parameter: "leaf.unfoldDays", currentValue: 4.8, source: null, conditions: "Normalized lab days", uncertainty: "No species-specific unfolding dataset attached", status: "demo-only" },
    { parameter: "capitulum.initiationDay", currentValue: 29, source: "schneiter-miller-1981", conditions: "The source supports R1 morphology, not day 29", uncertainty: "Numeric age remains demo-only", status: "demo-only" },
    { parameter: "stem.geometry", currentValue: "normalized geometry constants", source: null, conditions: "Renderer scale, not botanical units", uncertainty: "Not a measured cultivar morphology dataset", status: "art-direction-demo" },
    { parameter: "leaf.geometry", currentValue: "normalized geometry constants", source: null, conditions: "Renderer scale, not botanical units", uncertainty: "Not a measured cultivar morphology dataset", status: "art-direction-demo" },
  ],
} as const


/** Regional natural-reference profile, not a universal cultivar calendar. */
export const SUNFLOWER_NATURAL_REFERENCE = {
  id: "helianthus-annuus-ndsu-north-dakota-calendar-reference-v1",
  region: "North Dakota, USA",
  timeBasis: "calendar-days-after-planting",
  referenceDays: {
    VE: 10, V4: 20, V8: 28, R1: 46, R2: 61, R3: 67,
    R4: 71, R5_1: 73, R5_5: 77, R6: 84, R7: 86, R8: 104, R9: 119,
  },
  totalReferenceDays: 119,
  gddBaseFahrenheit: 44,
  gddBaseCelsius: 6.7,
  status: "regional-reference-not-universal",
} as const
