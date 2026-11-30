import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Card } from '../db/db'
import { MODULES, moduleById, type ModuleDef } from '../content/deck'
import { introduceCards, useTrainingClock } from '../db/training'
import { isMastered } from '../logic/srs'
import { levelStatus } from '../logic/progress'
import { Meter } from '../components/ui'
import ModuleReading from './ModuleReading'
import { ReviewDrill } from './Review'
import { go, href } from '../router'

export const NEW_PER_BATCH = 8

export interface ModuleProgress {
  mod: ModuleDef
  introduced: number
  mastered: number
}

export function moduleProgress(cards: Card[]): ModuleProgress[] {
  return MODULES.map((mod) => {
    const mine = cards.filter((c) => c.module === mod.id)
    return { mod, introduced: mine.length, mastered: mine.filter(isMastered).length }
  })
}

/** First module of the current level that still has cards to introduce. */
export function currentModule(progress: ModuleProgress[], level: number): ModuleDef | undefined {
  return progress.find((p) => p.mod.level === level && p.introduced < p.mod.cards.length)?.mod
}

export function useLearningState() {
  return useLiveQuery(async () => {
    const [cards, attempts] = await Promise.all([db.cards.toArray(), db.attempts.toArray()])
    const status = levelStatus(attempts, cards)
    const progress = moduleProgress(cards)
    return { cards, status, progress, current: currentModule(progress, status.level) }
  }, [])
}

/** Reading + "add new cards" for one module, then review them right away. */
export function NewContentDrill({ moduleId, inSession }: { moduleId: string; inSession?: boolean }) {
  const mod = moduleById(moduleId)
  const introduced = useLiveQuery(() => db.cards.where('module').equals(moduleId).count(), [moduleId]) ?? 0
  const [learning, setLearning] = useState(false)
  if (!mod) return <p>Unknown module.</p>
  const left = mod.cards.length - introduced

  if (learning)
    return (
      <div className="stack">
        <ReviewDrill
          inSession={inSession}
          onEmpty={
            left > 0 ? (
              <button className="btn" onClick={() => introduceCards(moduleId, NEW_PER_BATCH)}>
                {NEW_PER_BATCH} more new cards ({left} left in this module)
              </button>
            ) : (
              <p className="muted">All cards of this module are in your deck.</p>
            )
          }
        />
        <button className="btn ghost small" onClick={() => setLearning(false)}>
          ← Back to the reading
        </button>
      </div>
    )

  return (
    <div className="stack">
      <div className="card stack">
        <h2>
          {mod.code} — {mod.title}
        </h2>
        <p className="muted small">Read it once (2–3 min), then test yourself right away.</p>
        <ModuleReading moduleId={moduleId} />
      </div>
      <div className="row wrap">
        <button
          className="btn big"
          onClick={async () => {
            if (left > 0) await introduceCards(moduleId, NEW_PER_BATCH)
            setLearning(true)
          }}
        >
          {left > 0 ? `Test me: ${Math.min(NEW_PER_BATCH, left)} new cards` : 'Review this module'}
        </button>
        <span className="muted small">
          {introduced}/{mod.cards.length} cards in your deck
        </span>
      </div>
    </div>
  )
}

export default function LearnPage({ moduleId }: { moduleId?: string }) {
  useTrainingClock(!!moduleId)
  const st = useLearningState()
  if (moduleId)
    return (
      <section className="stack">
        <a className="small" href={href('learn')}>
          ← All modules
        </a>
        <NewContentDrill moduleId={moduleId} inSession={false} />
      </section>
    )
  if (!st) return <p className="muted">Loading…</p>

  return (
    <section className="stack">
      <h1>Learn</h1>
      <p className="muted">
        You are at <strong>level {st.status.level}</strong>.{' '}
        {st.current ? (
          <>
            Next module: <a href={href('learn/' + st.current.id)}>{st.current.code} {st.current.title}</a>.
          </>
        ) : (
          'All content of your level is in your deck: keep reviewing and drilling until the gate opens.'
        )}{' '}
        Higher levels are open as a preview.
      </p>
      {st.current && (
        <button className="btn big" onClick={() => go('learn/' + st.current!.id)}>
          Continue: {st.current.code} {st.current.title}
        </button>
      )}
      {[1, 2].map((lvl) => (
        <div key={lvl} className="card stack">
          <h2>
            Level {lvl} — {lvl === 1 ? 'right continent' : 'right country'}
            {lvl > st.status.level && <span className="pill" style={{ marginLeft: 8 }}>preview</span>}
          </h2>
          <ul className="block-list">
            {st.progress
              .filter((p) => p.mod.level === lvl)
              .map((p) => (
                <li key={p.mod.id}>
                  <a href={href('learn/' + p.mod.id)}>
                    {p.mod.code} {p.mod.title}
                  </a>
                  <span className="muted small" style={{ minWidth: 150, textAlign: 'right' }}>
                    {p.introduced}/{p.mod.cards.length} · {p.mastered} mastered
                    <Meter value={p.introduced ? p.mastered / p.mod.cards.length : 0} />
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <p className="muted small">Level 3 (right region) arrives with V4.</p>
    </section>
  )
}
