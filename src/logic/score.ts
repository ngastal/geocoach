// Distance and region score (SPEC §5.6).
export const EARTH_RADIUS_KM = 6371
/** Calibrated on the A Community World map. */
export const MAP_SIZE_KM = 18_500

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = Math.PI / 180
  const dLat = (lat2 - lat1) * rad
  const dLng = (lng2 - lng1) * rad
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}

/** round(5000 × exp(−10 × d / D)) */
export function regionPoints(distanceKm: number, mapSizeKm = MAP_SIZE_KM): number {
  return Math.round(5000 * Math.exp((-10 * distanceKm) / mapSizeKm))
}
