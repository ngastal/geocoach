export const CONTINENTS = [
  'Europe',
  'Asia',
  'Middle East',
  'Africa',
  'North America',
  'Central America & Caribbean',
  'South America',
  'Oceania',
] as const

export type Continent = (typeof CONTINENTS)[number]
export type Tier = 'Core' | 'Regular' | 'Rare'

/** One row of data/countries.json, as is. */
export interface RawCountry {
  country: string
  region: string
  tier: Tier
  drive: 'L' | 'R'
  script: string
  tells: string
  lines: string
  plates: string
  confused_with: string
}

/** Country sheet enriched by the app (iso2, normalized continent). */
export interface Country extends RawCountry {
  iso2: string
  continent: Continent
  plonkitUrl: string
  /** Recognized countries from `confused_with` (iso2 codes). */
  confusedIso: string[]
}

export interface ScriptSample {
  text: string
  lang: string
  country: string
  tell: string
}

export interface ScriptFamily {
  family: string
  countries: string[]
  samples: ScriptSample[]
}

export interface Level1 {
  version: string
  note: string
  drivingLeft: Record<string, string[] | string> & { rule: string; traps: string[] }
  scripts: ScriptFamily[]
  lineZones: { pattern: string; where: string }[]
  stopWords: { word: string; where: string }[]
  sun: { rule: string; warning: string; tip: string }
  biomes: { name: string; where: string }[]
  camera: { name: string; tell: string; where: string }[]
  oneLook: { tell: string; country: string }[]
}

export interface Discriminator {
  clue: string
  values: Record<string, string>
}

export interface Cluster {
  id: string
  name: string
  members: string[]
  why: string
  discriminators: Discriminator[]
}
