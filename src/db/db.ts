// Local database (IndexedDB via Dexie). Everything stays in Nicolas’s browser.
import Dexie, { type EntityTable } from 'dexie'

export interface Setting {
  key: string
  value: unknown
}

/** "Report a mistake" note / item to check with the coach. */
export interface Report {
  id?: number
  createdAt: number
  source: string
  text: string
  done: boolean
}

/** Spaced repetition card (simplified SM-2, SPEC §6). */
export interface Card {
  id: string
  kind: string
  front: string
  back: string
  /** Multiple-choice options (including the right one). */
  choices?: string[]
  countryIso?: string
  clusterId?: string
  module?: string
  origin: 'content' | 'mistake'
  ease: number
  /** Interval in days (0 = never seen). */
  interval: number
  due: number
  reps: number
  lapses: number
  createdAt: number
  lastReviewedAt?: number
}

/** One answer given in a drill or an imported round. */
export interface Attempt {
  id?: number
  at: number
  exercise: string
  trueIso?: string
  answerIso?: string
  continentOk?: boolean
  countryOk?: boolean
  regionPts?: number
  /** Right/wrong for drills without a country stage (e.g. script sprint). */
  ok?: boolean
  ms?: number
  detail?: string
}

export interface Game {
  token: string
  importedAt: number
  playedAt: number
  mapName: string
  mode: string
  totalScore: number
  roundCount: number
}

export interface Round {
  id?: number
  gameToken: string
  index: number
  lat: number
  lng: number
  panoId?: string
  trueIso?: string
  guessLat?: number
  guessLng?: number
  guessIso?: string
  score: number
  distanceKm?: number
  timeS?: number
  note?: string
}

/** Training time per day (YYYY-MM-DD). */
export interface DayLog {
  date: string
  seconds: number
}

export class GeoCoachDB extends Dexie {
  settings!: EntityTable<Setting, 'key'>
  reports!: EntityTable<Report, 'id'>
  cards!: EntityTable<Card, 'id'>
  attempts!: EntityTable<Attempt, 'id'>
  games!: EntityTable<Game, 'token'>
  rounds!: EntityTable<Round, 'id'>
  days!: EntityTable<DayLog, 'date'>

  constructor(name = 'geocoach') {
    super(name)
    this.version(1).stores({
      settings: '&key',
      reports: '++id, createdAt, done',
      cards: '&id, due, kind, countryIso, clusterId, module',
      attempts: '++id, at, exercise, trueIso',
      games: '&token, playedAt',
      rounds: '++id, gameToken, [gameToken+index], trueIso',
      days: '&date',
    })
  }
}

export const db = new GeoCoachDB()

export const TABLE_NAMES = ['settings', 'reports', 'cards', 'attempts', 'games', 'rounds', 'days'] as const
export type TableName = (typeof TABLE_NAMES)[number]
