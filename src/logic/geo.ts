// "Which country is this point in?" using Natural Earth (world-atlas, 1:50m).
import { feature } from 'topojson-client'
import booleanPointInPolygon from '@turf/boolean-point-in-polygon'
import isoCountries from 'i18n-iso-countries'
import type { Feature, MultiPolygon, Polygon, Position } from 'geojson'
import type { Topology, GeometryCollection } from 'topojson-specification'
import { byIso } from '../content/content'
import { haversineKm } from './score'

export interface CountryHit {
  iso2: string
  name: string
}
export type CountryLookup = (lat: number, lng: number) => CountryHit | undefined

interface Shape {
  iso2: string
  name: string
  geom: Polygon | MultiPolygon
  bbox: [number, number, number, number]
}

/** world-atlas features without an ISO numeric id. */
const NAME_FIX: Record<string, string> = {
  Kosovo: 'XK',
  'N. Cyprus': 'CY',
  Somaliland: 'SO',
  'Indian Ocean Ter.': 'CX',
  'Siachen Glacier': 'IN',
}

/** Territories merged into another country (or missing) at 1:50m scale. */
const BOX_FIX: { iso2: string; name: string; lat: [number, number]; lng: [number, number] }[] = [
  { iso2: 'RE', name: 'Réunion', lat: [-21.5, -20.8], lng: [55.1, 55.9] },
  { iso2: 'YT', name: 'Mayotte', lat: [-13.1, -12.6], lng: [45, 45.4] },
  { iso2: 'GF', name: 'French Guiana', lat: [2, 6], lng: [-55, -51.5] },
  { iso2: 'MQ', name: 'Martinique', lat: [14.3, 15], lng: [-61.3, -60.8] },
  { iso2: 'GP', name: 'Guadeloupe', lat: [15.8, 16.6], lng: [-61.9, -61] },
  { iso2: 'GI', name: 'Gibraltar', lat: [36.105, 36.16], lng: [-5.37, -5.335] },
]

/** Max distance to snap a point that falls just outside the simplified coastline. */
const SNAP_KM = 50

function bboxOf(geom: Polygon | MultiPolygon): [number, number, number, number] {
  let minX = 180,
    minY = 90,
    maxX = -180,
    maxY = -90
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  for (const p of polys)
    for (const ring of p)
      for (const [x, y] of ring as Position[]) {
        if (x! < minX) minX = x!
        if (x! > maxX) maxX = x!
        if (y! < minY) minY = y!
        if (y! > maxY) maxY = y!
      }
  return [minX, minY, maxX, maxY]
}

export function buildLookup(topology: unknown): CountryLookup {
  const topo = topology as Topology<{ countries: GeometryCollection<{ name: string }> }>
  const fc = feature(topo, topo.objects.countries) as unknown as {
    features: Feature<Polygon | MultiPolygon, { name: string }>[]
  }
  const shapes: Shape[] = []
  for (const f of fc.features) {
    if (!f.geometry) continue
    const name = f.properties?.name ?? '?'
    const iso2 = f.id !== undefined ? isoCountries.numericToAlpha2(String(f.id)) : NAME_FIX[name]
    if (!iso2) continue
    shapes.push({ iso2, name: byIso.get(iso2)?.country ?? name, geom: f.geometry, bbox: bboxOf(f.geometry) })
  }

  return (lat, lng) => {
    for (const b of BOX_FIX)
      if (lat >= b.lat[0] && lat <= b.lat[1] && lng >= b.lng[0] && lng <= b.lng[1])
        return { iso2: b.iso2, name: byIso.get(b.iso2)?.country ?? b.name }

    const pt: Position = [lng, lat]
    for (const s of shapes) {
      const [x0, y0, x1, y1] = s.bbox
      if (lng < x0 || lng > x1 || lat < y0 || lat > y1) continue
      if (booleanPointInPolygon(pt, s.geom)) return { iso2: s.iso2, name: s.name }
    }

    // Not inside any polygon (coast, tiny island): nearest border vertex within SNAP_KM.
    let best: Shape | undefined
    let bestKm = SNAP_KM
    const margin = 1 // degrees
    for (const s of shapes) {
      const [x0, y0, x1, y1] = s.bbox
      if (lng < x0 - margin || lng > x1 + margin || lat < y0 - margin || lat > y1 + margin) continue
      const polys = s.geom.type === 'Polygon' ? [s.geom.coordinates] : s.geom.coordinates
      for (const p of polys)
        for (const ring of p)
          for (const [x, y] of ring as Position[]) {
            const d = haversineKm(lat, lng, y!, x!)
            if (d < bestKm) {
              bestKm = d
              best = s
            }
          }
    }
    return best ? { iso2: best.iso2, name: best.name } : undefined
  }
}

let cached: Promise<CountryLookup> | undefined

/** Loads the world map once (≈ 750 kB, only when needed). */
export function loadLookup(): Promise<CountryLookup> {
  cached ??= import('world-atlas/countries-50m.json').then((m) => buildLookup(m.default))
  return cached
}
