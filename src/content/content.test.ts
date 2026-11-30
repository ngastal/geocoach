import { describe, expect, it } from 'vitest'
import { clusters, contentIssues, countries, findCountries, findCountry, level1, plonkitSlug } from './content'
import { CONTINENTS } from './types'
import frLevel1 from '../../data/level1.json'
import frClusters from '../../data/clusters.json'

describe('loading the data files', () => {
  it('loads 119 countries, 12 groups and level 1', () => {
    expect(countries).toHaveLength(119)
    expect(clusters).toHaveLength(12)
    expect(level1.scripts.length).toBeGreaterThan(0)
  })

  it('gives every country a unique iso2 and a normalized continent', () => {
    const isos = countries.map((c) => c.iso2)
    expect(isos).not.toContain('??')
    expect(new Set(isos).size).toBe(isos.length)
    for (const c of countries) expect(CONTINENTS).toContain(c.continent)
  })

  it('splits Asia and Americas into continents', () => {
    expect(findCountry('Oman')?.continent).toBe('Middle East')
    expect(findCountry('Japan')?.continent).toBe('Asia')
    expect(findCountry('Guatemala')?.continent).toBe('Central America & Caribbean')
    expect(findCountry('Brazil')?.continent).toBe('South America')
    expect(findCountry('Canada')?.continent).toBe('North America')
  })

  it('recognizes every confusion group member', () => {
    for (const cl of clusters) for (const m of cl.members) expect(findCountry(m), m).toBeDefined()
  })

  it('handles parentheses, aliases and alternatives', () => {
    expect(findCountry('US Virgin Islands (US cars, left-hand traffic)')?.iso2).toBe('VI')
    expect(findCountry('Bosnia')?.iso2).toBe('BA')
    expect(findCountries('Netherlands (or Luxembourg)').map((c) => c.iso2)).toEqual(['NL'])
    expect(findCountries('Albania / Kosovo').map((c) => c.iso2)).toEqual(['AL', 'XK'])
  })

  it('flags countries mentioned without a sheet (Tanzania, Falklands)', () => {
    const txt = contentIssues().map((i) => i.text).join('\n')
    expect(txt).toContain('Tanzania')
    expect(txt).toContain('Falkland Islands')
  })

  it('builds clean Plonk It links', () => {
    expect(plonkitSlug('United Kingdom')).toBe('united-kingdom')
    expect(plonkitSlug('Åland')).toBe('aland')
    expect(plonkitSlug('Curaçao')).toBe('curacao')
  })
})

describe('English translation matches the coach’s French originals', () => {
  it('level1: same number of items in every section', () => {
    const fr = frLevel1 as unknown as typeof level1 & { drivingLeft: { pieges: string[] } }
    expect(level1.version).toBe(fr.version)
    expect(level1.scripts.map((s) => s.samples.length)).toEqual(fr.scripts.map((s) => s.samples.length))
    expect(level1.scripts.map((s) => s.countries.length)).toEqual(fr.scripts.map((s) => s.countries.length))
    for (const k of ['lineZones', 'stopWords', 'biomes', 'camera', 'oneLook'] as const)
      expect(level1[k].length, k).toBe(fr[k].length)
    expect(level1.drivingLeft.traps.length).toBe(fr.drivingLeft.pieges.length)
    const leftCount = (d: Record<string, unknown>) =>
      Object.values(d).filter(Array.isArray).reduce((n, a) => n + (a as unknown[]).length, 0)
    expect(leftCount(level1.drivingLeft)).toBe(leftCount(fr.drivingLeft))
    // scripts' original text samples are untouched
    expect(level1.scripts.flatMap((s) => s.samples.map((x) => x.text))).toEqual(
      fr.scripts.flatMap((s) => s.samples.map((x) => x.text)),
    )
  })

  it('clusters: same groups, members and discriminators', () => {
    const fr = (frClusters as { clusters: typeof clusters }).clusters
    expect(clusters.length).toBe(fr.length)
    clusters.forEach((cl, i) => {
      const f = fr[i]!
      expect(cl.members.length, cl.name).toBe(f.members.length)
      expect(cl.discriminators.length, cl.name).toBe(f.discriminators.length)
      cl.discriminators.forEach((d, j) =>
        expect(Object.keys(d.values).length, `${cl.name} / ${d.clue}`).toBe(Object.keys(f.discriminators[j]!.values).length),
      )
    })
  })
})
