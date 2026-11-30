// Saves pasted GeoGuessr games: game, rounds, one attempt per round, mistake cards.
import { db } from './db'
import { addMistakeCard } from './training'
import { loadLookup } from '../logic/geo'
import { enrichRounds, parseGame, splitJsonValues, ImportError, type EnrichedRound } from '../logic/geoguessr'

export interface ImportReport {
  token: string
  mapName: string
  totalScore: number
  status: 'imported' | 'already' | 'error'
  message?: string
  rounds?: EnrichedRound[]
}

export async function importPasted(text: string): Promise<ImportReport[]> {
  const values = splitJsonValues(text)
  if (values.length === 0) throw new ImportError('Nothing to import: paste the whole text of the game page.')
  const lookup = await loadLookup()
  const reports: ImportReport[] = []
  for (const v of values) {
    let game
    try {
      game = parseGame(v)
    } catch (e) {
      reports.push({ token: '?', mapName: '?', totalScore: 0, status: 'error', message: e instanceof Error ? e.message : String(e) })
      continue
    }
    if (await db.games.get(game.token)) {
      reports.push({ token: game.token, mapName: game.mapName, totalScore: game.totalScore, status: 'already' })
      continue
    }
    const rounds = enrichRounds(game, lookup)
    await db.transaction('rw', [db.games, db.rounds, db.attempts], async () => {
      await db.games.add({
        token: game.token,
        importedAt: Date.now(),
        playedAt: game.playedAt,
        mapName: game.mapName,
        mode: game.mode,
        totalScore: game.totalScore,
        roundCount: rounds.length,
      })
      await db.rounds.bulkAdd(
        rounds.map((r) => ({
          gameToken: game.token,
          index: r.index,
          lat: r.lat,
          lng: r.lng,
          panoId: r.panoId,
          trueIso: r.trueIso,
          guessLat: r.guess?.lat,
          guessLng: r.guess?.lng,
          guessIso: r.guessIso,
          score: r.score,
          distanceKm: r.distanceKm,
          timeS: r.timeS,
        })),
      )
      await db.attempts.bulkAdd(
        rounds.map((r) => ({
          at: r.startTime ?? game.playedAt + r.index,
          exercise: 'geoguessr',
          trueIso: r.trueIso,
          answerIso: r.guessIso,
          continentOk: r.continentOk ?? (r.guess ? undefined : false),
          countryOk: r.countryOk ?? (r.guess ? undefined : false),
          regionPts: r.score,
          ms: r.timeS !== undefined ? r.timeS * 1000 : undefined,
          detail: `${game.token}#${r.index + 1}`,
        })),
      )
    })
    for (const r of rounds) if (r.countryOk === false && r.trueIso && r.guessIso) await addMistakeCard(r.trueIso, r.guessIso)
    reports.push({ token: game.token, mapName: game.mapName, totalScore: game.totalScore, status: 'imported', rounds })
  }
  return reports
}

export async function deleteGame(token: string): Promise<void> {
  await db.transaction('rw', [db.games, db.rounds, db.attempts], async () => {
    await db.games.delete(token)
    await db.rounds.where('gameToken').equals(token).delete()
    await db.attempts.filter((a) => a.exercise === 'geoguessr' && !!a.detail?.startsWith(token + '#')).delete()
  })
}
