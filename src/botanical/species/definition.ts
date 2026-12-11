/** Generic species contract. Growth curves and organ construction are injected per species. */
export type LifeformType = "annual" | "biennial" | "perennial" | "woody-perennial" | "succulent"
export type CycleEndRule = "hold" | "repeat" | "seed" | "dormant"

export interface SpeciesStageDefinition {
  id: string
  /** Inclusive start day in the explicitly named lab fixture timeline. */
  startDay: number
  /** Exclusive end day; the final stage includes the configured fixture endpoint. */
  endDay: number
}

export interface SpeciesPhenologyDefinition {
  emergenceStartDay: number
  emergenceDurationDays: number
  vegetativeStartDay: number
  vegetativeDurationDays: number
  budStartDay: number
  budDurationDays: number
  bloomStartDay: number
  bloomDurationDays: number
  fadeStartDay: number
  fadeDurationDays: number
  senescenceStartOffsetDays: number
  senescenceDurationDays: number
  leafCountStartDay: number
  leafCountBase: number
  leafCountMax: number
}

export interface SpeciesDefinition<Morphology = unknown> {
  id: string
  version: string
  lifeform: LifeformType
  lifecycle: {
    /** Lab-only timeline retained for engine diagnostics; not the product cycle. */
    labFixtureDays: number
    /** Product-facing virtual cycle, where defined for this species. */
    virtualCycleDays: number | null
    /** Natural-reference duration; calibration metadata, not a second running clock. */
    naturalReferenceDays: number | null
    cycleEndRule: CycleEndRule
  }
  stages: readonly SpeciesStageDefinition[]
  phenology: SpeciesPhenologyDefinition
  /** Stable identifiers resolved by the organ-archetype registry. */
  organArchetypes: readonly string[]
  morphology: Morphology
}
