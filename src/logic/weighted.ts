// Weighted draw (SPEC §6): Core ×3, Regular ×2, Rare ×1, then ×2 for weak countries.
import type { Tier } from '../content/types'

export const TIER_WEIGHT: Record<Tier, number> = { Core: 3, Regular: 2, Rare: 1 }

export function countryWeight(tier: Tier, weak: boolean): number {
  return TIER_WEIGHT[tier] * (weak ? 2 : 1)
}

/** Picks one item with probability proportional to its weight. `rnd` in [0, 1). */
export function weightedPick<T>(items: readonly T[], weight: (t: T) => number, rnd: () => number = Math.random): T {
  if (items.length === 0) throw new Error('weightedPick: empty list')
  const ws = items.map((t) => Math.max(0, weight(t)))
  const total = ws.reduce((a, b) => a + b, 0)
  if (total <= 0) return items[Math.floor(rnd() * items.length)]!
  let r = rnd() * total
  for (let i = 0; i < items.length; i++) {
    r -= ws[i]!
    if (r < 0) return items[i]!
  }
  return items[items.length - 1]!
}

export function shuffle<T>(arr: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

/** Picks up to n distinct items at random. */
export function sample<T>(arr: readonly T[], n: number, rnd: () => number = Math.random): T[] {
  return shuffle(arr, rnd).slice(0, n)
}
