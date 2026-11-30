import { describe, expect, it } from 'vitest'
import world from 'world-atlas/countries-50m.json'
import { buildLookup } from './geo'
import { averageScore, enrichRounds, ImportError, parseGame, splitJsonValues } from './geoguessr'
import { continentOf } from './worldContinents'

const lookup = buildLookup(world)

function fakeGame(token: string, rounds: { lat: number; lng: number; g: [number, number]; pts: number }[], total?: number) {
  return {
    token,
    type: 'standard',
    mode: 'standard',
    mapName: 'A Community World',
    timeLimit: 120,
    rounds: rounds.map((r, i) => ({
      lat: r.lat,
      lng: r.lng,
      panoId: '6D385877485F',
      startTime: `2026-11-30T10:0${i}:00.000+00:00`,
    })),
    player: {
      nick: 'Cannakiwi',
      totalScore: total !== undefined ? { amount: String(total), unit: 'points' } : undefined,
      guesses: rounds.map((r) => ({
        lat: r.g[0],
        lng: r.g[1],
        timedOut: false,
        roundScoreInPoints: r.pts,
        distanceInMeters: 1234567,
        time: 87,
      })),
    },
  }
}

describe('country lookup (point in polygon)', () => {
  const cases: [string, number, number, string][] = [
    ['Paris', 48.8566, 2.3522, 'FR'],
    ['Sydney', -33.87, 151.21, 'AU'],
    ['Johannesburg', -26.2, 28.04, 'ZA'],
    ['Bogotá', 4.71, -74.07, 'CO'],
    ['Tenerife (Canaries)', 28.29, -16.63, 'ES'],
    ['Réunion', -21.11, 55.53, 'RE'],
    ['Gibraltar', 36.14, -5.353, 'GI'],
    ['Pristina (Kosovo)', 42.66, 21.16, 'XK'],
    ['Christmas Island', -10.49, 105.63, 'CX'],
    ['Macau', 22.19, 113.54, 'MO'],
    ['Åland', 60.1, 19.94, 'AX'],
    ['Muscat (Oman)', 23.59, 58.41, 'OM'],
    ['Tunis', 36.8, 10.18, 'TN'],
  ]
  for (const [label, lat, lng, iso] of cases) it(label, () => expect(lookup(lat, lng)?.iso2).toBe(iso))

  it('returns nothing in the middle of the ocean', () => {
    expect(lookup(0, -30)).toBeUndefined()
  })
  it('knows continents of countries without coverage', () => {
    expect(continentOf('TZ')).toBe('Africa')
    expect(continentOf('SA')).toBe('Middle East')
    expect(continentOf('HN')).toBe('Central America & Caribbean')
    expect(continentOf('MX')).toBe('North America')
  })
})

describe('GeoGuessr import', () => {
  const g1 = fakeGame(
    'yYEFpL8yRttu31hd',
    [
      { lat: -33.87, lng: 151.21, g: [-26.2, 28.04], pts: 500 }, // Australia → South Africa
      { lat: 48.8566, lng: 2.3522, g: [48.5, 2.5], pts: 4900 },
    ],
    10756,
  )

  it('reads rounds, scores, decodes the panoId', () => {
    const g = parseGame(g1)
    expect(g.token).toBe('yYEFpL8yRttu31hd')
    expect(g.totalScore).toBe(10756)
    expect(g.rounds).toHaveLength(2)
    expect(g.rounds[0]).toMatchObject({ panoId: 'm8XwH_', score: 500, distanceKm: 1234.567, timeS: 87 })
  })

  it('falls back to the sum of rounds when the total is missing', () => {
    expect(parseGame(fakeGame('t', [{ lat: 0, lng: 0, g: [1, 1], pts: 1200 }, { lat: 0, lng: 0, g: [1, 1], pts: 300 }])).totalScore).toBe(1500)
  })

  it('finds real and guessed countries, right/wrong per stage', () => {
    const [r1, r2] = enrichRounds(parseGame(g1), lookup)
    expect(r1).toMatchObject({ trueIso: 'AU', guessIso: 'ZA', continentOk: false, countryOk: false })
    expect(r2).toMatchObject({ trueIso: 'FR', guessIso: 'FR', continentOk: true, countryOk: true })
  })

  it('Colombia → Canaries is a continent mistake', () => {
    const g = parseGame(fakeGame('c', [{ lat: 4.71, lng: -74.07, g: [28.29, -16.63], pts: 0 }]))
    expect(enrichRounds(g, lookup)[0]).toMatchObject({ trueIso: 'CO', guessIso: 'ES', continentOk: false })
  })

  it('accepts one game, an array, or several games pasted together, with junk around', () => {
    const one = JSON.stringify(g1)
    expect(splitJsonValues(one)).toHaveLength(1)
    expect(splitJsonValues(`[${one},${one}]`)).toHaveLength(2)
    expect(splitJsonValues(`Pretty-print ☐\n${one}\n\n${one}\n${one}`)).toHaveLength(3)
  })

  it('rejects text that is not a game', () => {
    expect(() => splitJsonValues('{ oops')).not.toThrow() // incomplete → nothing
    expect(() => splitJsonValues('{"a": }')).toThrow(ImportError)
    expect(() => parseGame({ hello: 1 })).toThrow(ImportError)
  })

  it('reference average: 10 756, 18 205, 12 347 → 13 769', () => {
    expect(averageScore([{ totalScore: 10756 }, { totalScore: 18205 }, { totalScore: 12347 }])).toBe(13769)
  })
})

import reference from './fixtures/reference-games.json'
import { parseTime } from './geoguessr'

describe("Nicolas's 3 reference games (baseline 2026-11-30)", () => {
  const games = reference.map(parseGame)

  it('totals 10 756, 18 205, 12 347 → average 13 769', () => {
    expect(games.map((g) => g.totalScore)).toEqual([10756, 18205, 12347])
    expect(averageScore(games)).toBe(13769)
    // the sum of the rounds gives the same totals
    expect(games.map((g) => g.rounds.reduce((s, r) => s + r.score, 0))).toEqual([10756, 18205, 12347])
  })

  it('reads the 7-decimal timestamps and decodes the panoIds', () => {
    expect(parseTime('2026-11-30T13:06:19.4740000Z')).toBe(Date.parse('2026-11-30T13:06:19.474Z'))
    expect(games[0]!.playedAt).toBe(Date.parse('2026-11-30T13:06:19.474Z'))
    expect(games[0]!.rounds[0]!.panoId).toBe('m8XwH_kfZiuxzyQhIVdKUA')
    expect(games[0]!.mapName).toBe('A Community World')
  })

  it('point-in-polygon finds the same real country as GeoGuessr on all 15 rounds', () => {
    for (const g of games)
      for (const r of g.rounds) expect(lookup(r.lat, r.lng)?.iso2, `${g.token} round ${r.index + 1}`).toBe(r.streakCode)
  })

  it('finds the mistakes noted by the coach', () => {
    const all = games.flatMap((g) => enrichRounds(g, lookup))
    const wrong = all.filter((r) => !r.countryOk).map((r) => `${r.trueIso}>${r.guessIso}`)
    expect(wrong).toEqual(['AU>ZA', 'ZA>CL', 'CH>AT', 'OM>TN', 'MO>MY', 'LT>RO', 'CO>ES'])
    const contWrong = all.filter((r) => r.continentOk === false).map((r) => `${r.trueIso}>${r.guessIso}`)
    expect(contWrong).toEqual(['AU>ZA', 'ZA>CL', 'OM>TN', 'CO>ES'])
    expect(all.filter((r) => r.countryOk)).toHaveLength(8)
  })
})
