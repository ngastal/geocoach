import { describe, expect, it } from 'vitest'
import { MODULES, getCardDef, mistakeCard, mistakeCardId } from './deck'
import { byIso } from './content'

describe('card deck', () => {
  const all = MODULES.flatMap((m) => m.cards)

  it('has unique ids and every module has cards', () => {
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length)
    for (const m of MODULES) expect(m.cards.length, m.id).toBeGreaterThan(0)
  })

  it('every choice card contains its answer, without duplicates', () => {
    for (const c of all.filter((c) => c.kind === 'choice')) {
      expect(c.choices, c.id).toContain(c.answer)
      expect(new Set(c.choices).size, c.id).toBe(c.choices!.length)
      expect(c.choices!.length, c.id).toBeGreaterThanOrEqual(2)
    }
  })

  it('driving cards agree with countries.json', () => {
    for (const c of MODULES[0]!.cards)
      if (c.countryIso) expect(c.answer, c.id).toBe(byIso.get(c.countryIso)!.drive === 'L' ? 'Left' : 'Right')
    expect(MODULES[0]!.cards.find((c) => c.countryIso === 'PH')?.answer).toBe('Right')
    expect(MODULES[0]!.cards.find((c) => c.countryIso === 'RW')?.answer).toBe('Right')
  })

  it('builds mistake cards from two countries', () => {
    const c = mistakeCard(mistakeCardId('AU', 'ZA'))!
    expect(c.prompt).toContain('South Africa')
    expect(c.prompt).toContain('Australia')
    expect(c.clusterId).toBe('southern-hemisphere-left')
    expect(getCardDef('mistake:AU:ZA')).toBeDefined()
  })
})
