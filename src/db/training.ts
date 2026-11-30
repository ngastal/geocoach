// Writes during training: cards, attempts, time.
import { useEffect } from 'react'
import { db, type Attempt, type Card } from './db'
import { getCardDef, mistakeCardId, moduleById } from '../content/deck'
import { byIso } from '../content/content'
import { newSrsState, review, type Rating } from '../logic/srs'
import { dayKey } from '../logic/progress'

function cardRow(id: string, now: number): Card | undefined {
  const def = getCardDef(id)
  if (!def) return undefined
  return {
    id,
    kind: def.kind,
    front: def.big ? `${def.prompt} ${def.big}` : def.prompt,
    back: def.answer,
    countryIso: def.countryIso,
    clusterId: def.clusterId,
    module: def.module,
    origin: def.module === 'mistakes' ? 'mistake' : 'content',
    ...newSrsState(now),
    createdAt: now,
  }
}

/** Adds the next `n` not-yet-introduced cards of a module. Returns how many were added. */
export async function introduceCards(moduleId: string, n: number): Promise<number> {
  const mod = moduleById(moduleId)
  if (!mod) return 0
  const existing = new Set(await db.cards.where('module').equals(moduleId).primaryKeys())
  const now = Date.now()
  const rows = mod.cards
    .filter((c) => !existing.has(c.id))
    .slice(0, n)
    .map((c, i) => cardRow(c.id, now + i)!)
  await db.cards.bulkAdd(rows)
  return rows.length
}

/** Creates "you confused A with B" card if it does not exist yet (both must have a sheet). */
export async function addMistakeCard(trueIso: string, answerIso: string): Promise<boolean> {
  if (!byIso.has(trueIso) || !byIso.has(answerIso) || trueIso === answerIso) return false
  const id = mistakeCardId(trueIso, answerIso)
  if (await db.cards.get(id)) return false
  const row = cardRow(id, Date.now())
  if (!row) return false
  await db.cards.add(row)
  return true
}

export async function rateCard(card: Card, rating: Rating, inSession: boolean): Promise<void> {
  const now = Date.now()
  const next = review(card, rating, now, inSession)
  await db.cards.update(card.id, { ...next, lastReviewedAt: now })
}

export async function dueCards(now = Date.now()): Promise<Card[]> {
  return db.cards.where('due').belowOrEqual(now).sortBy('due')
}

export async function recordAttempt(a: Omit<Attempt, 'id' | 'at'> & { at?: number }): Promise<void> {
  await db.attempts.add({ ...a, at: a.at ?? Date.now() })
  if (a.countryOk === false && a.trueIso && a.answerIso) await addMistakeCard(a.trueIso, a.answerIso)
}

export async function addTrainingSeconds(seconds: number): Promise<void> {
  const date = dayKey(Date.now())
  await db.transaction('rw', db.days, async () => {
    const d = await db.days.get(date)
    await db.days.put({ date, seconds: (d?.seconds ?? 0) + seconds })
  })
}

/** Counts training time while the page is visible. */
export function useTrainingClock(active = true): void {
  useEffect(() => {
    if (!active) return
    const STEP = 10
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void addTrainingSeconds(STEP)
    }, STEP * 1000)
    return () => window.clearInterval(id)
  }, [active])
}
