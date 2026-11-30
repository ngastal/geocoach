// Loads and normalizes the data files (single source of truth for content).
// countries.json is used as is; level1 and clusters come from their English
// translations in data/en/ (French originals kept untouched in data/).
import rawCountries from '../../data/countries.json'
import rawLevel1 from '../../data/en/level1.json'
import rawClusters from '../../data/en/clusters.json'
import { COUNTRY_META, CONTINENT_ASSUMPTIONS } from './countryMeta'
import { CONTINENTS, type Cluster, type Continent, type Country, type Level1, type RawCountry } from './types'

/** lowercase, no accents, no parentheses, normalized spaces. */
export function normName(s: string): string {
  return s
    .replace(/\(.*?\)/g, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function plonkitSlug(englishName: string): string {
  return englishName
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const missing: string[] = []

export const countries: Country[] = (rawCountries as RawCountry[]).map((c) => {
  const meta = COUNTRY_META[c.country]
  if (!meta) missing.push(c.country)
  return {
    ...c,
    iso2: meta?.iso2 ?? '??',
    continent: (meta?.continent ?? 'Europe') as Continent,
    plonkitUrl: `https://www.plonkit.net/${plonkitSlug(c.country)}`,
    confusedIso: [],
  }
})

export const byIso = new Map<string, Country>(countries.map((c) => [c.iso2, c]))

const byName = new Map<string, Country>()
for (const c of countries) {
  byName.set(normName(c.country), c)
  for (const a of COUNTRY_META[c.country]?.aliases ?? []) byName.set(normName(a), c)
}

/** Finds a country sheet from its name or an alias (parentheses ignored). */
export function findCountry(name: string): Country | undefined {
  return byName.get(normName(name))
}

/** Splits "A / B", "A, B" or "A or B" and returns every recognized country. */
export function findCountries(text: string): Country[] {
  const out: Country[] = []
  for (const part of text.replace(/\(.*?\)/g, '').split(/\s*(?:\/|,|\+| or )\s*/)) {
    const c = findCountry(part)
    if (c && !out.includes(c)) out.push(c)
  }
  return out
}

for (const c of countries) {
  c.confusedIso = findCountries(c.confused_with).map((x) => x.iso2)
}

export const level1 = rawLevel1 as unknown as Level1
export const clusters = (rawClusters as { clusters: Cluster[] }).clusters

export function clustersOf(iso2: string): Cluster[] {
  return clusters.filter((cl) => cl.members.some((m) => findCountry(m)?.iso2 === iso2))
}

export function countriesOfContinent(cont: Continent): Country[] {
  return countries.filter((c) => c.continent === cont)
}

export const continentIndex = (c: Continent) => CONTINENTS.indexOf(c)

export interface ContentIssue {
  source: string
  text: string
}

/**
 * Automatic "To check" list: names in the data files with no country sheet,
 * continent choices to confirm. Nothing is invented: we only flag.
 */
export function contentIssues(): ContentIssue[] {
  const issues: ContentIssue[] = []
  for (const m of missing) issues.push({ source: 'countries.json', text: `"${m}": no known country code / continent.` })

  const seen = new Set<string>()
  const check = (source: string, name: string) => {
    const key = source + '|' + name
    if (seen.has(key)) return
    seen.add(key)
    if (findCountries(name).length === 0)
      issues.push({ source, text: `"${name}" has no sheet in countries.json: sheet to be completed.` })
  }
  for (const cl of clusters) for (const m of cl.members) check(`clusters.json (${cl.name})`, m)
  for (const [k, v] of Object.entries(level1.drivingLeft))
    if (Array.isArray(v) && k !== 'traps') for (const n of v) check('level1.json (left-hand traffic)', n)
  for (const o of level1.oneLook) check('level1.json (one look)', o.country)

  for (const a of CONTINENT_ASSUMPTIONS) {
    if (byIso.has(a.iso2)) issues.push({ source: 'Normalized continent', text: a.note })
  }
  return issues
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

/** Display name for any ISO2 code (country sheet name first, then the browser's list). */
export function countryName(iso2: string | undefined): string {
  if (!iso2) return '—'
  const c = byIso.get(iso2)
  if (c) return c.country
  try {
    return regionNames.of(iso2) ?? iso2
  } catch {
    return iso2
  }
}
