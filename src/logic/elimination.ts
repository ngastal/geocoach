// Elimination drill (SPEC §5.4): 2–4 clues from the country sheets → pick the country among 4.
// Distractors come from the same confusion group.
import { byIso, clustersOf, countries, findCountry, normName } from '../content/content'
import type { Country } from '../content/types'
import { countryWeight, sample, shuffle, weightedPick } from './weighted'

export interface Clue {
  field: 'drive' | 'script' | 'lines' | 'plates' | 'tell'
  text: string
  /** True when no distractor shares this clue. */
  decisive: boolean
}

export interface EliminationQuestion {
  target: Country
  options: Country[]
  clues: Clue[]
}

/** Same confusion group first, then the sheet's "confused with", then same continent. */
export function distractorsFor(target: Country, rnd: () => number = Math.random): Country[] {
  const fromGroups = clustersOf(target.iso2).flatMap((cl) => cl.members.map((m) => findCountry(m)))
  const fromSheet = target.confusedIso.map((i) => byIso.get(i))
  const pool = [...new Set([...fromGroups, ...fromSheet].filter((c): c is Country => !!c && c.iso2 !== target.iso2))]
  let picked = sample(pool, 3, rnd)
  if (picked.length < 3) {
    const same = countries.filter((c) => c.continent === target.continent && c !== target && !picked.includes(c))
    picked = [...picked, ...sample(same, 3 - picked.length, rnd)]
  }
  if (picked.length < 3) picked = [...picked, ...sample(countries.filter((c) => c !== target && !picked.includes(c)), 3 - picked.length, rnd)]
  return picked
}

const splitTells = (t: string) =>
  t
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)

function mentionsName(text: string, c: Country): boolean {
  return normName(text).includes(normName(c.country))
}

export function cluesFor(target: Country, others: Country[]): Clue[] {
  const same = (a: string, b: string) => normName(a) === normName(b)
  const all: Clue[] = [
    { field: 'drive', text: `Drives on the ${target.drive === 'L' ? 'left' : 'right'}`, decisive: others.every((o) => o.drive !== target.drive) },
    { field: 'script', text: `Script / language: ${target.script}`, decisive: others.every((o) => !same(o.script, target.script)) },
    { field: 'lines', text: `Lines: ${target.lines}`, decisive: others.every((o) => !same(o.lines, target.lines)) },
    { field: 'plates', text: `Plates: ${target.plates}`, decisive: others.every((o) => !same(o.plates, target.plates)) },
    ...splitTells(target.tells).map((t) => ({
      field: 'tell' as const,
      text: t,
      decisive: others.every((o) => !splitTells(o.tells).some((x) => same(x, t))),
    })),
  ]
  // Never give away the answer by name (e.g. "Canaries volcanic" is fine, "Spanish" for Spain is fine).
  return all.filter((c) => c.text.trim() && !mentionsName(c.text, target) && !/to be completed/i.test(c.text))
}

export function makeQuestion(weak: Set<string>, rnd: () => number = Math.random): EliminationQuestion {
  for (let attempt = 0; attempt < 20; attempt++) {
    const target = weightedPick(countries, (c) => countryWeight(c.tier, weak.has(c.iso2)), rnd)
    const others = distractorsFor(target, rnd)
    const clues = cluesFor(target, others)
    const decisive = shuffle(clues.filter((c) => c.decisive && c.field !== 'tell'), rnd)[0] ?? shuffle(clues.filter((c) => c.decisive), rnd)[0]
    if (!decisive) continue
    const n = 2 + Math.floor(rnd() * 3) // 2..4 clues
    const rest = shuffle(clues.filter((c) => c !== decisive), rnd).slice(0, n - 1)
    // Keep a stable reading order: drive, script, lines, plates, other clues.
    const order = ['drive', 'script', 'lines', 'plates', 'tell']
    const chosen = [decisive, ...rest].sort((a, b) => order.indexOf(a.field) - order.indexOf(b.field))
    return { target, options: shuffle([target, ...others], rnd), clues: chosen }
  }
  throw new Error('Could not build an elimination question')
}
