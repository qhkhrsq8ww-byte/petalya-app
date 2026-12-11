/**
 * Converts explicitly consented, normalized daily rhythm summaries into gentle
 * fictional plant-environment cues. These are product metaphors, not physiology.
 * No raw health measurements belong in the Growth Engine.
 */
export interface HumanRhythmInput {
  /** Normalized movement/activity regularity, 0..1. */
  movement: number
  /** Normalized sleep sufficiency/regularity, 0..1. */
  sleep: number
  /** Normalized long-term cardiovascular trend, 0..1; a temperature-like rhythm proxy, not body temperature. */
  heartRateTrend: number
}

export interface PlantEnvironment {
  /** Light-like vitality cue, 0..1. */
  light: number
  /** Water-like care rhythm cue, 0..1. Not a measure of body or soil hydration. */
  water: number
  /** Temperature-like rest/season rhythm cue, 0..1. */
  temperature: number
}

function unit(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0.5
}

/**
 * Movement -> light; sleep -> water-like care rhythm; heart-rate trend ->
 * temperature-like rhythm. These are symbolic product mappings, not physiology.
 * Missing values should be supplied as 0.5
 * by the caller. A neutral profile is always the default.
 */
export function mapHumanRhythmsToEnvironment(input: HumanRhythmInput): PlantEnvironment {
  return {
    light: unit(input.movement),
    water: unit(input.sleep),
    temperature: unit(input.heartRateTrend),
  }
}

export const NEUTRAL_PLANT_ENVIRONMENT: PlantEnvironment = {
  light: 0.5,
  water: 0.5,
  temperature: 0.5,
}
