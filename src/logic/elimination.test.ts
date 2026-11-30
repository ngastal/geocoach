import { describe, expect, it } from 'vitest'
import { byIso, normName } from '../content/content'
import { cluesFor, distractorsFor, makeQuestion } from './elimination'

let seed = 7
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

describe('elimination drill', () => {
  it('takes distractors from the same confusion group', () => {
    const au = byIso.get('AU')!
    const group = new Set(['NZ', 'ZA', 'BW', 'NA', 'LS', 'SZ'])
    for (let i = 0; i < 20; i++) for (const d of distractorsFor(au, rnd)) expect(group.has(d.iso2) || au.confusedIso.includes(d.iso2)).toBe(true)
  })

  it('always builds 4 distinct options, 2–4 clues, at least one decisive, no name given away', () => {
    for (let i = 0; i < 300; i++) {
      const q = makeQuestion(new Set(), rnd)
      expect(new Set(q.options.map((o) => o.iso2)).size).toBe(4)
      expect(q.options).toContain(q.target)
      expect(q.clues.length).toBeGreaterThanOrEqual(2)
      expect(q.clues.length).toBeLessThanOrEqual(4)
      expect(q.clues.some((c) => c.decisive)).toBe(true)
      for (const c of q.clues) expect(normName(c.text)).not.toContain(normName(q.target.country))
    }
  })

  it('a decisive clue is really not shared by a distractor', () => {
    const es = byIso.get('ES')!
    const pt = byIso.get('PT')!
    const clues = cluesFor(es, [pt])
    expect(clues.find((c) => c.field === 'drive')?.decisive).toBe(false) // both drive on the right
  })
})
