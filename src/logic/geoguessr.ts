// Parsing the JSON of https://www.geoguessr.com/api/v3/games/<token> (SPEC §5.8).
import { decodePanoId } from './panoId'
import { haversineKm } from './score'
import { continentOf } from './worldContinents'
import type { CountryLookup } from './geo'

export interface ParsedRound {
  index: number
  lat: number
  lng: number
  panoId?: string
  streakCode?: string
  startTime?: number
  guess?: { lat: number; lng: number }
  timedOut: boolean
  score: number
  distanceKm?: number
  timeS?: number
}

export interface ParsedGame {
  token: string
  mapName: string
  mode: string
  timeLimit?: number
  playedAt: number
  totalScore: number
  rounds: ParsedRound[]
}

export class ImportError extends Error {}

/** Splits pasted text into JSON values (one game, an array, or several games pasted one after another). */
export function splitJsonValues(text: string): unknown[] {
  const out: unknown[] = []
  let depth = 0
  let start = -1
  let inStr = false
  let esc = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inStr) {
      if (esc) esc = false
      else if (ch === '\\') esc = true
      else if (ch === '"') inStr = false
      continue
    }
    if (ch === '"') inStr = depth > 0
    else if (ch === '{' || ch === '[') {
      if (depth === 0) start = i
      depth++
    } else if (ch === '}' || ch === ']') {
      depth--
      if (depth === 0 && start >= 0) {
        try {
          const v = JSON.parse(text.slice(start, i + 1))
          if (Array.isArray(v)) out.push(...v)
          else out.push(v)
        } catch {
          throw new ImportError('The pasted text is not valid JSON. Copy the whole page with Ctrl+A, Ctrl+C.')
        }
        start = -1
      }
      if (depth < 0) depth = 0
    }
  }
  return out
}

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN
  return Number.isFinite(n) ? n : undefined
}

type Json = Record<string, unknown>

/** GeoGuessr writes 7 decimals ("13:06:19.4740000Z"); keep 3 so every browser can read it. */
export function parseTime(v: unknown): number | undefined {
  if (typeof v !== 'string') return undefined
  const t = Date.parse(v.replace(/(.d{3})d+/, '$1'))
  return Number.isFinite(t) ? t : undefined
}

export function parseGame(raw: unknown): ParsedGame {
  const g = raw as Json
  if (!g || typeof g !== 'object' || !Array.isArray(g.rounds) || typeof g.token !== 'string')
    throw new ImportError('This does not look like a GeoGuessr game (no "token" or "rounds").')
  const player = (g.player ?? {}) as Json
  const guesses = (Array.isArray(player.guesses) ? player.guesses : []) as Json[]
  const rounds: ParsedRound[] = []
  ;(g.rounds as Json[]).forEach((r, i) => {
    const guess = guesses[i]
    if (!guess) return // round not played
    const glat = num(guess.lat)
    const glng = num(guess.lng)
    const timedOut = guess.timedOut === true && guess.timedOutWithGuess !== true
    const score =
      num(guess.roundScoreInPoints) ?? num((guess.roundScore as Json | undefined)?.amount) ?? 0
    const distM = num(guess.distanceInMeters) ?? num(((guess.distance as Json | undefined)?.meters as Json | undefined)?.amount)
    const lat = num(r.lat)!
    const lng = num(r.lng)!
    const hasGuess = glat !== undefined && glng !== undefined && !(timedOut && glat === 0 && glng === 0)
    rounds.push({
      index: i,
      lat,
      lng,
      panoId: decodePanoId(r.panoId as string | undefined),
      streakCode: typeof r.streakLocationCode === 'string' ? r.streakLocationCode.toUpperCase() : undefined,
      startTime: parseTime(r.startTime),
      guess: hasGuess ? { lat: glat!, lng: glng! } : undefined,
      timedOut,
      score,
      distanceKm: distM !== undefined && hasGuess ? distM / 1000 : hasGuess ? haversineKm(lat, lng, glat!, glng!) : undefined,
      timeS: num(guess.time),
    })
  })
  const total =
    num(player.totalScoreInPoints) ??
    num((player.totalScore as Json | undefined)?.amount) ??
    rounds.reduce((s, r) => s + r.score, 0)
  return {
    token: g.token,
    mapName: typeof g.mapName === 'string' ? g.mapName : 'Unknown map',
    mode: [g.type, g.mode].filter((x) => typeof x === 'string').join(' / ') || 'standard',
    timeLimit: num(g.timeLimit),
    playedAt: rounds[0]?.startTime ?? Date.now(),
    totalScore: total,
    rounds,
  }
}

export interface EnrichedRound extends ParsedRound {
  trueIso?: string
  trueName?: string
  guessIso?: string
  guessName?: string
  continentOk?: boolean
  countryOk?: boolean
}

/** Adds real/guessed country (point in polygon) and right/wrong per stage. */
export function enrichRounds(game: ParsedGame, lookup: CountryLookup): EnrichedRound[] {
  return game.rounds.map((r) => {
    const t = lookup(r.lat, r.lng)
    const trueIso = r.streakCode ?? t?.iso2
    const gHit = r.guess ? lookup(r.guess.lat, r.guess.lng) : undefined
    const tc = continentOf(trueIso)
    const gc = continentOf(gHit?.iso2)
    return {
      ...r,
      trueIso,
      trueName: t?.name,
      guessIso: gHit?.iso2,
      guessName: gHit?.name,
      continentOk: tc !== undefined ? tc === gc : undefined,
      countryOk: trueIso !== undefined ? trueIso === gHit?.iso2 : undefined,
    }
  })
}

export function averageScore(games: { totalScore: number }[]): number {
  if (games.length === 0) return 0
  return Math.round(games.reduce((s, g) => s + g.totalScore, 0) / games.length)
}
