// Progress maths: accuracy per stage, weak countries, confusions, level gates, streak.
import { clusters, findCountry } from '../content/content'
import type { Attempt, Card, DayLog } from '../db/db'
import { isMastered } from './srs'

export interface StageAccuracy {
  n: number
  continent: number | null
  country: number | null
  nCountry: number
}

const ratio = (ok: number, n: number) => (n ? ok / n : null)

export function stageAccuracy(attempts: Attempt[]): StageAccuracy {
  const withC = attempts.filter((a) => a.continentOk !== undefined)
  const withK = attempts.filter((a) => a.countryOk !== undefined)
  return {
    n: withC.length,
    continent: ratio(withC.filter((a) => a.continentOk).length, withC.length),
    country: ratio(withK.filter((a) => a.countryOk).length, withK.length),
    nCountry: withK.length,
  }
}

/** Attempts that count as "rounds" for the gates (drills with a real country + imported rounds). */
export const roundAttempts = (attempts: Attempt[]) => attempts.filter((a) => a.trueIso && a.countryOk !== undefined)

/** Rolling accuracy over the last 20 rounds per real country. */
export function countryMastery(attempts: Attempt[], window = 20): Map<string, { n: number; acc: number }> {
  const by = new Map<string, Attempt[]>()
  for (const a of [...roundAttempts(attempts)].sort((x, y) => y.at - x.at)) {
    const list = by.get(a.trueIso!) ?? []
    if (list.length < window) list.push(a)
    by.set(a.trueIso!, list)
  }
  const out = new Map<string, { n: number; acc: number }>()
  for (const [iso, list] of by) out.set(iso, { n: list.length, acc: list.filter((a) => a.countryOk).length / list.length })
  return out
}

/** Weak = rolling accuracy below 70 % with at least 3 rounds. */
export function weakCountries(attempts: Attempt[]): Set<string> {
  const out = new Set<string>()
  for (const [iso, m] of countryMastery(attempts)) if (m.n >= 3 && m.acc < 0.7) out.add(iso)
  return out
}

export function topConfusions(attempts: Attempt[], k = 10): { trueIso: string; answerIso: string; n: number }[] {
  const counts = new Map<string, number>()
  for (const a of attempts)
    if (a.countryOk === false && a.trueIso && a.answerIso && a.trueIso !== a.answerIso) {
      const key = a.trueIso + '>' + a.answerIso
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([key, n]) => {
      const [trueIso, answerIso] = key.split('>') as [string, string]
      return { trueIso, answerIso, n }
    })
}

export function clusterIsos(clusterId: string): string[] {
  const cl = clusters.find((c) => c.id === clusterId)
  return cl ? cl.members.map((m) => findCountry(m)?.iso2).filter((x): x is string => !!x) : []
}

/** Per confusion group: accuracy over its last 20 rounds. */
export function clusterMastery(attempts: Attempt[], window = 20): { id: string; name: string; n: number; acc: number | null }[] {
  const sorted = [...roundAttempts(attempts)].sort((x, y) => y.at - x.at)
  return clusters.map((cl) => {
    const isos = new Set(clusterIsos(cl.id))
    const list = sorted.filter((a) => isos.has(a.trueIso!)).slice(0, window)
    return { id: cl.id, name: cl.name, n: list.length, acc: ratio(list.filter((a) => a.countryOk).length, list.length) }
  })
}

// ---------- Level gates (SPEC §4) ----------

export interface GateCheck {
  label: string
  value: string
  progress: number // 0..1
  ok: boolean
}

export interface LevelStatus {
  level: 1 | 2 | 3
  gate: GateCheck[]
}

export function levelStatus(attempts: Attempt[], cards: Card[]): LevelStatus {
  const last100 = [...roundAttempts(attempts)].sort((a, b) => b.at - a.at).slice(0, 100)
  const n = last100.length

  // Level 1: < 5 % continent errors over the last 100 rounds AND 25 level-1 cards mastered.
  const contErr = n ? last100.filter((a) => a.continentOk === false).length / n : 1
  const mastered1 = cards.filter((c) => c.module?.startsWith('L1.') && isMastered(c)).length
  const gate1: GateCheck[] = [
    {
      label: 'Continent errors, last 100 rounds',
      value: n ? `${pct(contErr)} (${n}/100 rounds)` : 'no rounds yet',
      progress: n < 100 ? (n / 100) * (contErr < 0.05 ? 1 : 0.5) : contErr < 0.05 ? 1 : Math.max(0, 1 - (contErr - 0.05) * 5),
      ok: n >= 100 && contErr < 0.05,
    },
    { label: 'Level-1 cards mastered (≥ 7 days)', value: `${mastered1}/25`, progress: Math.min(1, mastered1 / 25), ok: mastered1 >= 25 },
  ]
  if (!gate1.every((g) => g.ok)) return { level: 1, gate: gate1 }

  // Level 2: 85 % right countries over 100 rounds AND ≥ 80 % on each of the 12 groups.
  const countryAcc = n ? last100.filter((a) => a.countryOk).length / n : 0
  const groups = clusterMastery(attempts)
  const groupsOk = groups.filter((g) => g.acc !== null && g.acc >= 0.8).length
  const gate2: GateCheck[] = [
    { label: 'Right country, last 100 rounds', value: pct(countryAcc), progress: Math.min(1, countryAcc / 0.85), ok: countryAcc >= 0.85 },
    { label: 'Groups at ≥ 80 %', value: `${groupsOk}/${groups.length}`, progress: groupsOk / groups.length, ok: groupsOk === groups.length },
  ]
  if (!gate2.every((g) => g.ok)) return { level: 2, gate: gate2 }

  return {
    level: 3,
    gate: [{ label: 'Average ≥ 4,000 pts/round on Core countries (Funnel, V2)', value: '—', progress: 0, ok: false }],
  }
}

// ---------- Days ----------

export const dayKey = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Consecutive days with ≥ 1 min of training, ending today (or yesterday). */
export function streakDays(days: DayLog[], now: number): number {
  const active = new Set(days.filter((d) => d.seconds >= 60).map((d) => d.date))
  let t = now
  if (!active.has(dayKey(t))) t -= 86_400_000
  let n = 0
  while (active.has(dayKey(t))) {
    n++
    t -= 86_400_000
  }
  return n
}

export const pct = (x: number | null) => (x === null ? '—' : `${Math.round(x * 100)} %`)
