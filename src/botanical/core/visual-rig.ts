/** Renderer-neutral visual channels. Biological state stays in the organ model. */
export interface LeafVisualChannels {
  visibility: number
  lengthScale: number
  widthScale: number
  unfold: number
  curl: number
  droop: number
  turgor: number
  senescence: number
}

export interface FlowerVisualChannels {
  visibility: number
  budVolume: number
  bractSpread: number
  rayOpening: number
  rayOpeningAngle: number
  rayCurl: number
  rayDroop: number
  rayAbscission: number
  discAnthesis: number
  discMaturity: number
  seedFill: number
  headDroop: number
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
}

/** Keep shape dimensions independent: droop/curl never scale leaf length or width. */
export function mapLeafVisualChannels(input: {
  visibility: number
  unfold: number
  droop: number
  turgor: number
  senescence: number
}): LeafVisualChannels {
  const unfold = clamp01(input.unfold)
  return {
    visibility: clamp01(input.visibility),
    // Organ length/width already encode anatomical expansion; the rig must not apply it twice.
    lengthScale: 1,
    widthScale: 1,
    unfold,
    curl: (1 - unfold) * 0.42 + (1 - clamp01((input.turgor - 0.82) / 0.36)) * 0.08,
    droop: clamp01(input.droop / 0.8) * 0.8,
    turgor: clamp01((input.turgor - 0.82) / 0.36),
    senescence: clamp01(input.senescence),
  }
}

/** Bud, ray florets and disc progress remain separate channels through anthesis. */
export function mapFlowerVisualChannels(input: {
  visibility: number
  budScale: number
  openness: number
  bractScale: number
  rayFloretAbscission: number
  anthesisProgress: number
  discMaturity: number
  seedFill: number
  headDroop: number
}): FlowerVisualChannels {
  const opening = clamp01(input.openness)
  return {
    visibility: clamp01(input.visibility),
    budVolume: clamp01(input.budScale) * (1 - opening * 0.88),
    bractSpread: clamp01(input.bractScale) * (0.58 + opening * 0.42),
    rayOpening: opening,
    rayOpeningAngle: opening * Math.PI * 0.48,
    rayCurl: (1 - opening) * 0.18,
    rayDroop: clamp01(input.rayFloretAbscission) * 0.28,
    rayAbscission: clamp01(input.rayFloretAbscission),
    discAnthesis: clamp01(input.anthesisProgress),
    discMaturity: clamp01(input.discMaturity),
    seedFill: clamp01(input.seedFill),
    headDroop: clamp01(input.headDroop),
  }
}
