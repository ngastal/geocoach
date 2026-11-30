// Chargement et normalisation des 3 fichiers de data/ (source de vérité du contenu).
import rawCountries from '../../data/countries.json'
import rawLevel1 from '../../data/level1.json'
import rawClusters from '../../data/clusters.json'
import { COUNTRY_META, CONTINENT_ASSUMPTIONS } from './countryMeta'
import { CONTINENTS, type Cluster, type Continent, type Country, type Level1, type RawCountry } from './types'

/** minuscules, sans accents, sans parenthèses, espaces normalisés. */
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
    nameFr: meta?.fr ?? c.country,
    continent: (meta?.continent ?? 'Europe') as Continent,
    plonkitUrl: `https://www.plonkit.net/${plonkitSlug(c.country)}`,
    confusedIso: [],
  }
})

export const byIso = new Map<string, Country>(countries.map((c) => [c.iso2, c]))

const byName = new Map<string, Country>()
for (const c of countries) {
  byName.set(normName(c.country), c)
  byName.set(normName(c.nameFr), c)
  for (const a of COUNTRY_META[c.country]?.aliases ?? []) byName.set(normName(a), c)
}

/** Retrouve une fiche pays depuis un nom français ou anglais (parenthèses ignorées). */
export function findCountry(name: string): Country | undefined {
  return byName.get(normName(name))
}

/** Découpe « A / B » ou « A, B » et retrouve chaque pays reconnu. */
export function findCountries(text: string): Country[] {
  const out: Country[] = []
  for (const part of text.replace(/\(.*?\)/g, '').split(/\s*(?:\/|,|\+| ou )\s*/)) {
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
 * Liste automatique « À vérifier » : noms des fichiers data sans fiche pays,
 * choix de continent à confirmer. Rien n'est inventé : on signale seulement.
 */
export function contentIssues(): ContentIssue[] {
  const issues: ContentIssue[] = []
  for (const m of missing) issues.push({ source: 'countries.json', text: `« ${m} » : pas de code pays / continent connu.` })

  const seen = new Set<string>()
  const check = (source: string, name: string) => {
    const key = source + '|' + name
    if (seen.has(key)) return
    seen.add(key)
    if (findCountries(name).length === 0)
      issues.push({ source, text: `« ${name} » n'a pas de fiche dans countries.json : fiche À compléter.` })
  }
  for (const cl of clusters) for (const m of cl.members) check(`clusters.json (${cl.name})`, m)
  for (const [k, v] of Object.entries(level1.drivingLeft))
    if (Array.isArray(v) && k !== 'pieges') for (const n of v) check('level1.json (conduite à gauche)', n)
  for (const o of level1.oneLook) check('level1.json (un seul regard)', o.country)

  for (const a of CONTINENT_ASSUMPTIONS) {
    const c = byIso.get(a.iso2)
    if (c) issues.push({ source: 'Continent normalisé', text: a.note })
  }
  return issues
}
