export const CONTINENTS = [
  'Europe',
  'Asie',
  'Moyen-Orient',
  'Afrique',
  'Amérique du Nord',
  'Amérique centrale & Caraïbes',
  'Amérique du Sud',
  'Océanie',
] as const

export type Continent = (typeof CONTINENTS)[number]
export type Tier = 'Core' | 'Regular' | 'Rare'

/** Une ligne de data/countries.json, telle quelle. */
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

/** Fiche pays enrichie par l'app (iso2, nom français, continent normalisé). */
export interface Country extends RawCountry {
  iso2: string
  nameFr: string
  continent: Continent
  plonkitUrl: string
  /** Pays de `confused_with` reconnus (codes iso2). */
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
  drivingLeft: Record<string, string[] | string> & { rule: string; pieges: string[] }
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
