/** Shared centerline mapping for every stem-attached organ in the Growth Lab renderer. */
export interface StemAnchor {
  x: number
  y: number
  z: number
}

export function stemCenterlineX(lean: number, heightRatio: number): number {
  const t = Number.isFinite(heightRatio) ? Math.max(0, Math.min(1, heightRatio)) : 0
  const safeLean = Number.isFinite(lean) ? lean : 0
  return safeLean * 0.008 * Math.pow(t, 1.55)
}

export function stemAnchorAt(
  totalHeight: number,
  lean: number,
  heightRatio: number,
  z = 0,
): StemAnchor {
  const ratio = Number.isFinite(heightRatio) ? Math.max(0, Math.min(1, heightRatio)) : 0
  const safeHeight = Number.isFinite(totalHeight) ? Math.max(0, totalHeight) : 0
  return {
    x: stemCenterlineX(lean, ratio),
    y: safeHeight * ratio,
    z,
  }
}
