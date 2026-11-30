import { describe, expect, it } from 'vitest'
import { isMastered, newSrsState, review } from './srs'
import { countryWeight, weightedPick } from './weighted'
import { haversineKm, regionPoints } from './score'
import { decodePanoId } from './panoId'

const DAY = 86_400_000

describe('SM-2 (simplified)', () => {
  const now = 1_000_000
  it('starts at ease 2.5, never reviewed', () => {
    expect(newSrsState(now)).toMatchObject({ ease: 2.5, interval: 0, due: now })
  })
  it('Again: 10 min inside a session, 1 day outside, ease −0.2', () => {
    const s = { ...newSrsState(now), interval: 10 }
    const inSession = review(s, 'again', now, true)
    expect(inSession).toMatchObject({ interval: 1, ease: 2.3, lapses: 1 })
    expect(inSession.due).toBe(now + 600_000)
    expect(review(s, 'again', now, false).due).toBe(now + DAY)
  })
  it('ease never drops below 1.3', () => {
    let s = newSrsState(now)
    for (let i = 0; i < 20; i++) s = review(s, 'again', now)
    expect(s.ease).toBe(1.3)
  })
  it('Hard ×1.2, Good ×ease, Easy ×ease×1.3', () => {
    const s = { ...newSrsState(now), interval: 10 }
    expect(review(s, 'hard', now).interval).toBe(12)
    expect(review(s, 'good', now).interval).toBe(25)
    expect(review(s, 'easy', now).interval).toBe(32.5)
    expect(review(s, 'good', now).due).toBe(now + 25 * DAY)
  })
  it('new card: Good → 1 day, Easy → 3.25 days', () => {
    expect(review(newSrsState(now), 'good', now).interval).toBe(1)
    expect(review(newSrsState(now), 'easy', now).interval).toBe(3.25)
  })
  it('mastered at ≥ 7 days', () => {
    expect(isMastered({ interval: 6.9 })).toBe(false)
    expect(isMastered({ interval: 7 })).toBe(true)
  })
})

describe('weighted draw', () => {
  it('weights Core 3, Regular 2, Rare 1, ×2 when weak', () => {
    expect(countryWeight('Core', false)).toBe(3)
    expect(countryWeight('Regular', false)).toBe(2)
    expect(countryWeight('Rare', false)).toBe(1)
    expect(countryWeight('Rare', true)).toBe(2)
    expect(countryWeight('Core', true)).toBe(6)
  })
  it('picks proportionally to weight', () => {
    const items = ['a', 'b'] as const
    const w = (x: string) => (x === 'a' ? 3 : 1)
    expect(weightedPick(items, w, () => 0)).toBe('a')
    expect(weightedPick(items, w, () => 0.74)).toBe('a')
    expect(weightedPick(items, w, () => 0.76)).toBe('b')
    // statistical check with a seeded generator
    let seed = 42
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    let a = 0
    for (let i = 0; i < 10_000; i++) if (weightedPick(items, w, rnd) === 'a') a++
    expect(a / 10_000).toBeGreaterThan(0.72)
    expect(a / 10_000).toBeLessThan(0.78)
  })
  it('never picks a zero-weight item', () => {
    for (let r = 0; r < 1; r += 0.05) expect(weightedPick(['x', 'y'], (x) => (x === 'x' ? 0 : 1), () => r)).toBe('y')
  })
})

describe('score', () => {
  it('haversine: Paris → New York ≈ 5837 km', () => {
    expect(haversineKm(48.8566, 2.3522, 40.7128, -74.006)).toBeCloseTo(5837, -1)
  })
  it('region points = round(5000·exp(−10·d/18500))', () => {
    expect(regionPoints(0)).toBe(5000)
    expect(regionPoints(185)).toBe(Math.round(5000 * Math.exp(-0.1)))
    expect(regionPoints(1850)).toBe(1839)
    expect(regionPoints(20000)).toBe(0)
  })
})

describe('panoId decoding', () => {
  it('decodes hex ASCII', () => {
    // "m8XwH_" in hex
    expect(decodePanoId('6D385877485F')).toBe('m8XwH_')
  })
  it('keeps a panoId that is already decoded', () => {
    expect(decodePanoId('m8XwH_abc-12')).toBe('m8XwH_abc-12')
  })
  it('handles missing values', () => {
    expect(decodePanoId(undefined)).toBeUndefined()
    expect(decodePanoId('')).toBeUndefined()
  })
})

import { sessionPlan } from './session'
import { streakDays } from './progress'

describe('session plan', () => {
  it('60 and 120 min plans add up', () => {
    expect(sessionPlan(60).reduce((s, b) => s + b.minutes, 0)).toBe(60)
    expect(sessionPlan(120).reduce((s, b) => s + b.minutes, 0)).toBe(120)
  })
  it('streak counts consecutive days ending today or yesterday', () => {
    const d = (s: string) => ({ date: s, seconds: 600 })
    const now = new Date(2026, 10, 30, 12).getTime()
    expect(streakDays([d('2026-11-30'), d('2026-11-29'), d('2026-11-27')], now)).toBe(2)
    expect(streakDays([d('2026-11-29'), d('2026-11-28')], now)).toBe(2)
    expect(streakDays([d('2026-11-27')], now)).toBe(0)
  })
})
