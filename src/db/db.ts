// Base locale (IndexedDB via Dexie). Tout reste dans le navigateur de Nicolas.
import Dexie, { type EntityTable } from 'dexie'

export interface Setting {
  key: string
  value: unknown
}

/** Note « Signaler une erreur » / élément à vérifier avec le coach. */
export interface Report {
  id?: number
  createdAt: number
  source: string
  text: string
  done: boolean
}

/** Carte de répétition espacée (SM-2 simplifié, SPEC §6). */
export interface Card {
  id: string
  kind: string
  front: string
  back: string
  /** Réponses possibles pour le QCM (dont la bonne). */
  choices?: string[]
  countryIso?: string
  clusterId?: string
  module?: string
  origin: 'contenu' | 'erreur'
  ease: number
  /** Intervalle en jours (0 = jamais vue). */
  interval: number
  due: number
  reps: number
  lapses: number
  createdAt: number
  lastReviewedAt?: number
}

/** Une réponse donnée dans un exercice ou un round importé. */
export interface Attempt {
  id?: number
  at: number
  exercise: string
  trueIso?: string
  answerIso?: string
  continentOk?: boolean
  countryOk?: boolean
  regionPts?: number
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

/** Temps d'entraînement par jour (AAAA-MM-JJ). */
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
