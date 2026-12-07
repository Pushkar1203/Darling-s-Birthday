/** Snappier, sharper pacing as more photos are added. */
export type FilmPacing = {
  titleMs: number
  photoMs: number
  interludeMs: number
  kissMs: number
  finaleMs: number
  fadeSec: number
  kenScale: number
  kenDurationSec: number
  grainOpacity: number
  overlayBottom: number
  petalCount: 'full' | 'soft' | 'none'
  crispness: number
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

/** 0 = few photos (soft/cinematic), 1 = many photos (crisp/snappy). */
export function crispnessForCount(photoCount: number) {
  if (photoCount <= 3) return 0
  if (photoCount >= 16) return 1
  return (photoCount - 3) / 13
}

export function getPacing(photoCount: number): FilmPacing {
  const t = crispnessForCount(photoCount)

  return {
    titleMs: Math.round(lerp(5200, 2800, t)),
    photoMs: Math.round(lerp(5200, 2600, t)),
    interludeMs: Math.round(lerp(4200, 2200, t)),
    kissMs: Math.round(lerp(6800, 5600, t)),
    finaleMs: Math.round(lerp(7000, 4200, t)),
    fadeSec: Number(lerp(0.9, 0.35, t).toFixed(2)),
    kenScale: Number(lerp(1.1, 1.035, t).toFixed(3)),
    kenDurationSec: Number(lerp(7, 3.2, t).toFixed(2)),
    grainOpacity: Number(lerp(0.12, 0.03, t).toFixed(3)),
    overlayBottom: Number(lerp(0.78, 0.42, t).toFixed(2)),
    petalCount: t > 0.7 ? 'none' : t > 0.35 ? 'soft' : 'full',
    crispness: t,
  }
}
