// Spaced-repetition cards generated ONLY from the data files (SPEC §5.2).
// Card ids are stable so the review history survives app updates.
import { byIso, clusters, countries, findCountries, findCountry, level1, normName } from './content'
import type { Cluster } from './types'
import { sample, shuffle } from '../logic/weighted'

export interface CardDef {
  id: string
  module: string
  kind: 'choice' | 'flip'
  prompt: string
  /** Big text shown under the prompt (e.g. a script sample). */
  big?: string
  answer: string
  /** Multiple-choice options, including the answer (kind = choice). */
  choices?: string[]
  explain?: string
  countryIso?: string
  clusterId?: string
}

export interface ModuleDef {
  id: string
  level: 1 | 2 | 3
  code: string
  title: string
  cards: CardDef[]
}

/** Answer + up to 3 distinct distractors, shuffled (deterministic order per card id). */
function options(answer: string, pool: string[], n = 4): string[] {
  const others = [...new Set(pool.filter((p) => p !== answer))]
  return seededShuffle([answer, ...seededShuffle(others, answer).slice(0, n - 1)], answer + '#')
}

function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
  return shuffle(arr, rnd)
}

/** Stable id part; non-Latin text (e.g. หยุด) is kept as code points. */
const slug = (s: string) =>
  normName(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || [...s].map((ch) => ch.codePointAt(0)!.toString(36)).join('.')

// ---------- Level 1 ----------

function drivingCards(): CardDef[] {
  const out: CardDef[] = []
  const seen = new Set<string>()
  for (const [group, list] of Object.entries(level1.drivingLeft)) {
    if (!Array.isArray(list) || group === 'traps') continue
    for (const name of list) {
      const c = findCountry(name)
      const label = c?.country ?? name.replace(/\s*\(.*\)/, '')
      if (seen.has(label)) continue
      seen.add(label)
      out.push({
        id: 'drive:' + slug(label),
        module: 'L1.1',
        kind: 'choice',
        prompt: `Which side of the road does ${label} drive on?`,
        answer: 'Left',
        choices: ['Left', 'Right'],
        explain: name.includes('(') ? name : `Left-hand traffic (${group}).`,
        countryIso: c?.iso2,
      })
    }
  }
  for (const trap of level1.drivingLeft.traps) {
    const nt = normName(trap)
    for (const c of countries) {
      if (seen.has(c.country) || !nt.includes(normName(c.country))) continue
      seen.add(c.country)
      out.push({
        id: 'drive:' + slug(c.country),
        module: 'L1.1',
        kind: 'choice',
        prompt: `Which side of the road does ${c.country} drive on?`,
        answer: c.drive === 'L' ? 'Left' : 'Right',
        choices: ['Left', 'Right'],
        explain: `Trap: ${trap}`,
        countryIso: c.iso2,
      })
    }
  }
  return out
}

export function scriptAnswer(s: { lang: string; country: string }): string {
  return `${s.lang} — ${s.country}`
}

function scriptCards(): CardDef[] {
  const all = level1.scripts.flatMap((f) => f.samples.map(scriptAnswer))
  return level1.scripts.flatMap((f) => {
    const family = f.samples.map(scriptAnswer)
    return f.samples.map((s) => {
      const answer = scriptAnswer(s)
      const near = family.filter((x) => x !== answer)
      const pool = near.length >= 3 ? near : [...near, ...seededShuffle(all.filter((x) => !family.includes(x)), answer).slice(0, 3 - near.length)]
      return {
        id: 'script:' + slug(s.lang + ' ' + s.text),
        module: 'L1.2',
        kind: 'choice' as const,
        prompt: 'Which language / country is this?',
        big: s.text,
        answer,
        choices: options(answer, pool),
        explain: `${f.family}: ${s.tell}`,
        countryIso: findCountries(s.country)[0]?.iso2,
      }
    })
  })
}

function whereCards<T>(
  module: string,
  prefix: string,
  items: T[],
  key: (t: T) => string,
  prompt: (t: T) => string,
  where: (t: T) => string,
): CardDef[] {
  const pool = items.map(where)
  return items.map((t) => ({
    id: `${prefix}:${slug(key(t))}`,
    module,
    kind: 'choice' as const,
    prompt: prompt(t),
    answer: where(t),
    choices: options(where(t), pool),
  }))
}

function linesCards(): CardDef[] {
  return whereCards(
    'L1.3',
    'lines',
    level1.lineZones,
    (z) => z.pattern,
    (z) => `Road lines: “${z.pattern}”. Where?`,
    (z) => z.where,
  )
}

function stopCards(): CardDef[] {
  return whereCards(
    'L1.4',
    'stop',
    level1.stopWords,
    (s) => s.word,
    (s) => `The stop sign reads “${s.word}”. Where?`,
    (s) => s.where,
  )
}

function sunBiomeCards(): CardDef[] {
  const sun: CardDef[] = [
    { id: 'sun:rule', module: 'L1.5', kind: 'flip', prompt: 'Sun rule outside the tropics?', answer: level1.sun.rule },
    { id: 'sun:warning', module: 'L1.5', kind: 'flip', prompt: 'When must you NOT use the sun?', answer: level1.sun.warning },
    { id: 'sun:tip', module: 'L1.5', kind: 'flip', prompt: 'Very short shadows at noon mean…?', answer: level1.sun.tip },
  ]
  return [
    ...sun,
    ...whereCards('L1.5', 'biome', level1.biomes, (b) => b.name, (b) => `Biome: ${b.name}. Where?`, (b) => b.where),
  ]
}

function cameraCards(): CardDef[] {
  const names = level1.camera.map((c) => c.name)
  return level1.camera.map((c) => ({
    id: 'camera:' + slug(c.name),
    module: 'L1.6',
    kind: 'choice' as const,
    prompt: `Which camera / car? “${c.tell}”`,
    answer: c.name,
    choices: options(c.name, names),
    explain: `Where: ${c.where}`,
  }))
}

// ---------- Level 2 ----------

function oneLookCards(): CardDef[] {
  const pool = level1.oneLook.map((o) => o.country)
  return level1.oneLook.map((o) => {
    const iso = findCountries(o.country)[0]?.iso2
    // Distractors: same continent first (harder), then anything.
    const cont = iso ? byIso.get(iso)?.continent : undefined
    const near = pool.filter((p) => p !== o.country && cont && findCountries(p)[0]?.continent === cont)
    return {
      id: 'onelook:' + slug(o.tell),
      module: 'L2.1',
      kind: 'choice' as const,
      prompt: `One look: ${o.tell}. Which country?`,
      answer: o.country,
      choices: options(o.country, near.length >= 3 ? near : [...near, ...pool]),
      countryIso: iso,
    }
  })
}

function coreCards(): CardDef[] {
  return countries
    .filter((c) => c.tier === 'Core')
    .map((c) => ({
      id: 'core:' + c.iso2,
      module: 'L2.2',
      kind: 'flip' as const,
      prompt: `${c.country}: what do you check?`,
      answer: [`Clues: ${c.tells}`, `Lines: ${c.lines}`, `Plates: ${c.plates}`, `Script: ${c.script}`].join('\n'),
      explain: `Drives on the ${c.drive === 'L' ? 'left' : 'right'}. Often confused with ${c.confused_with}.`,
      countryIso: c.iso2,
    }))
}

function clusterCards(cl: Cluster, module: string): CardDef[] {
  const out: CardDef[] = []
  for (const d of cl.discriminators) {
    const keys = Object.keys(d.values)
    if (keys.length < 2) continue
    for (const [k, v] of Object.entries(d.values)) {
      // Skip a value shared by several keys: it would not discriminate.
      if (Object.values(d.values).filter((x) => normName(x) === normName(v)).length > 1) continue
      out.push({
        id: `cluster:${cl.id}:${slug(d.clue)}:${slug(k)}`,
        module,
        kind: 'choice',
        prompt: `${cl.name} — ${d.clue}: “${v}”. Which one?`,
        answer: k,
        choices: options(k, keys),
        explain: keys.map((x) => `${x} → ${d.values[x]}`).join('; '),
        countryIso: findCountries(k).length === 1 ? findCountries(k)[0]!.iso2 : undefined,
        clusterId: cl.id,
      })
    }
  }
  return out
}

// ---------- Mistake cards (built from imported rounds and drills) ----------

export function mistakeCardId(trueIso: string, answerIso: string): string {
  return `mistake:${trueIso}:${answerIso}`
}

export function mistakeCard(id: string): CardDef | undefined {
  const [, t, a] = id.split(':')
  const ct = t ? byIso.get(t) : undefined
  const ca = a ? byIso.get(a) : undefined
  if (!ct) return undefined
  const sheet = (c: typeof ct) =>
    `${c.country}: ${c.tells} | Lines: ${c.lines} | Plates: ${c.plates} | Drives on the ${c.drive === 'L' ? 'left' : 'right'}`
  const shared = ca
    ? clusters.filter(
        (cl) => cl.members.some((m) => findCountry(m)?.iso2 === ct.iso2) && cl.members.some((m) => findCountry(m)?.iso2 === ca.iso2),
      )
    : []
  return {
    id,
    module: 'mistakes',
    kind: 'flip',
    prompt: `You answered ${ca?.country ?? a} but it was ${ct.country}. How do you tell them apart?`,
    answer: [sheet(ct), ca ? sheet(ca) : ''].filter(Boolean).join('\n'),
    explain: shared.length ? `Group: ${shared.map((s) => s.name).join(', ')}` : undefined,
    countryIso: ct.iso2,
    clusterId: shared[0]?.id,
  }
}

// ---------- Modules ----------

export const MODULES: ModuleDef[] = [
  { id: 'L1.1', level: 1, code: '1.1', title: 'Driving side', cards: drivingCards() },
  { id: 'L1.2', level: 1, code: '1.2', title: 'Scripts', cards: scriptCards() },
  { id: 'L1.3', level: 1, code: '1.3', title: 'Road lines', cards: linesCards() },
  { id: 'L1.4', level: 1, code: '1.4', title: 'Stop sign word', cards: stopCards() },
  { id: 'L1.5', level: 1, code: '1.5', title: 'Sun & biomes', cards: sunBiomeCards() },
  { id: 'L1.6', level: 1, code: '1.6', title: 'Camera & car', cards: cameraCards() },
  { id: 'L2.1', level: 2, code: '2.1', title: '"One look" countries', cards: oneLookCards() },
  { id: 'L2.2', level: 2, code: '2.2', title: 'Big frequent countries (Core)', cards: coreCards() },
  ...clusters.map((cl, i) => ({
    id: `L2.3.${i + 1}`,
    level: 2 as const,
    code: `2.3.${i + 1}`,
    title: `Group: ${cl.name}`,
    cards: clusterCards(cl, `L2.3.${i + 1}`),
  })),
]

const CARD_INDEX = new Map<string, CardDef>(MODULES.flatMap((m) => m.cards.map((c) => [c.id, c] as const)))

export function getCardDef(id: string): CardDef | undefined {
  return CARD_INDEX.get(id) ?? (id.startsWith('mistake:') ? mistakeCard(id) : undefined)
}

export const moduleById = (id: string) => MODULES.find((m) => m.id === id)

/** Re-shuffles choices each time a card is shown (avoids learning positions). */
export function shownChoices(c: CardDef): string[] | undefined {
  return c.choices ? sample(c.choices, c.choices.length) : undefined
}
