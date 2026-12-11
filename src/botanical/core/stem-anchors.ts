/** Shared centerline mapping for every stem-attached organ in the Growth Lab renderer. */
export interface StemAnchor {
  x: number
  y: number
  z: number
}

export function stemCenterlineX(lean: number, heightRatio: number): number {
  const t = Math.max(0, Math.min(1, heightRatio))
  return lean * 0.008 * Math.pow(t, 1.55)
}

export function stemAnchorAt(
  totalHeight: number,
  lean: number,
  heightRatio: number,
  z = 0,
): StemAnchor {
  const ratio = Math.max(0, Math.min(1, heightRatio))
  return {
    x: stemCenterlineX(lean, ratio),
    y: Math.max(0, totalHeight) * ratio,
    z,
  }
}
