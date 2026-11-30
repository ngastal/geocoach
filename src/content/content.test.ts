import { describe, expect, it } from 'vitest'
import { clusters, contentIssues, countries, findCountries, findCountry, level1, plonkitSlug } from './content'
import { CONTINENTS } from './types'

describe('chargement des fichiers data', () => {
  it('charge les 119 pays, 12 groupes et le niveau 1', () => {
    expect(countries).toHaveLength(119)
    expect(clusters).toHaveLength(12)
    expect(level1.scripts.length).toBeGreaterThan(0)
  })

  it('donne à chaque pays un iso2 unique et un continent normalisé', () => {
    const isos = countries.map((c) => c.iso2)
    expect(isos).not.toContain('??')
    expect(new Set(isos).size).toBe(isos.length)
    for (const c of countries) expect(CONTINENTS).toContain(c.continent)
  })

  it('découpe Asia et Americas en continents', () => {
    expect(findCountry('Oman')?.continent).toBe('Moyen-Orient')
    expect(findCountry('Japon')?.continent).toBe('Asie')
    expect(findCountry('Guatemala')?.continent).toBe('Amérique centrale & Caraïbes')
    expect(findCountry('Brésil')?.continent).toBe('Amérique du Sud')
    expect(findCountry('Canada')?.continent).toBe('Amérique du Nord')
  })

  it('retrouve tous les membres des groupes de confusion', () => {
    for (const cl of clusters) for (const m of cl.members) expect(findCountry(m), m).toBeDefined()
  })

  it('retrouve les noms français avec parenthèses ou alternatives', () => {
    expect(findCountry('Îles Vierges américaines (voitures US, conduite à gauche)')?.iso2).toBe('VI')
    expect(findCountry('Bosnie')?.iso2).toBe('BA')
    expect(findCountries('Pays-Bas (ou Luxembourg)').map((c) => c.iso2)).toEqual(['NL'])
    expect(findCountries('Albanie / Kosovo').map((c) => c.iso2)).toEqual(['AL', 'XK'])
  })

  it('signale les pays cités sans fiche (Tanzanie, Malouines)', () => {
    const txt = contentIssues().map((i) => i.text).join('\n')
    expect(txt).toContain('Tanzanie')
    expect(txt).toContain('Malouines')
  })

  it('fabrique des liens Plonk It propres', () => {
    expect(plonkitSlug('United Kingdom')).toBe('united-kingdom')
    expect(plonkitSlug('Åland')).toBe('aland')
    expect(plonkitSlug('Curaçao')).toBe('curacao')
  })
})
