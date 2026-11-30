import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { setSetting, useSettings, type ActiveSession } from '../db/settings'
import { useTrainingClock } from '../db/training'
import { countryName } from '../content/content'
import { dayKey, levelStatus, pct, roundAttempts, stageAccuracy, topConfusions, weakCountries } from '../logic/progress'
import { assignedGame, sessionPlan, type Block } from '../logic/session'
import { fmtClock, useCountdown } from '../components/ui'
import { ReviewDrill } from './Review'
import { NewContentDrill, useLearningState } from './Learn'
import { SprintDrill } from './Sprint'
import { EliminationDrill } from './Elimination'
import { ImportPanel } from './Import'
import { go, href } from '../router'

export async function startSession(minutes: 60 | 120): Promise<void> {
  const now = Date.now()
  await setSetting('session', { minutes, startedAt: now, index: 0, blockStartedAt: now, finished: false })
  go('session')
}

async function nextBlock(s: ActiveSession): Promise<void> {
  const plan = sessionPlan(s.minutes)
  const last = s.index >= plan.length - 1
  await setSetting('session', last ? { ...s, finished: true } : { ...s, index: s.index + 1, blockStartedAt: Date.now() })
  window.scrollTo(0, 0)
}

function BlockBody({ block }: { block: Block }) {
  const learning = useLearningState()
  switch (block.kind) {
    case 'due':
      return <ReviewDrill inSession />
    case 'new':
      if (!learning) return <p className="muted">Loading…</p>
      return learning.current ? (
        <NewContentDrill key={learning.current.id} moduleId={learning.current.id} inSession />
      ) : (
        <div className="card">
          <p>All content of your level is already in your deck. Use this block for reviews:</p>
          <ReviewDrill inSession />
        </div>
      )
    case 'sprint':
      return <SprintDrill />
    case 'elimination':
      return <EliminationDrill />
    case 'game': {
      const level = learning?.status.level ?? 1
      return (
        <div className="stack">
          <div className="card stack">
            <h2>Today's game</h2>
            <p style={{ margin: 0 }}>
              Play: <strong>{assignedGame(level, learning?.current?.title.replace('Group: ', ''))}</strong>, No Move. Then import it
              below.
            </p>
            <a className="btn ghost" href="https://www.geoguessr.com" target="_blank" rel="noreferrer">
              Open GeoGuessr ↗
            </a>
            <p className="muted small" style={{ margin: 0 }}>
              During ranked games: no script, no extension, no GeoCoach open. Train here, play clean there.
            </p>
          </div>
          <ImportPanel />
        </div>
      )
    }
    case 'review':
      return <SessionSummary />
  }
}

/** End of session: 3 numbers + 3 priorities for tomorrow + copy for the coach. */
export function SessionSummary() {
  const data = useLiveQuery(async () => {
    const today = dayKey(Date.now())
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    const [day, attempts, cards] = await Promise.all([db.days.get(today), db.attempts.toArray(), db.cards.toArray()])
    return { day, attempts, cards, start: start.getTime() }
  }, [])
  const [copied, setCopied] = useState(false)
  if (!data) return <p className="muted">Loading…</p>

  const todayAttempts = data.attempts.filter((a) => a.at >= data.start)
  const todayRounds = roundAttempts(todayAttempts)
  const acc = stageAccuracy(todayRounds)
  const reviewed = data.cards.filter((c) => (c.lastReviewedAt ?? 0) >= data.start).length
  const minutes = Math.round((data.day?.seconds ?? 0) / 60)
  const status = levelStatus(data.attempts, data.cards)

  const week = data.attempts.filter((a) => a.at >= Date.now() - 7 * 86_400_000)
  const conf = topConfusions(week, 3)
  const weak = [...weakCountries(data.attempts)].slice(0, 3)
  const dueTomorrow = data.cards.filter((c) => c.due <= Date.now() + 86_400_000).length
  const priorities: string[] = []
  for (const c of conf) if (priorities.length < 2) priorities.push(`Separate ${countryName(c.trueIso)} from ${countryName(c.answerIso)} (${c.n}× this week)`)
  for (const w of weak) if (priorities.length < 2 && !priorities.some((p) => p.includes(countryName(w)))) priorities.push(`Weak country: ${countryName(w)}`)
  priorities.push(`${dueTomorrow} cards due by tomorrow`)
  if (priorities.length < 3) priorities.push(`Gate: ${status.gate.find((g) => !g.ok)?.label ?? 'open'}`)

  const numbers = [
    { v: `${minutes} min`, l: 'trained today' },
    { v: `${todayRounds.length}`, l: `rounds · country ${pct(acc.country)} · continent ${pct(acc.continent)}` },
    { v: `${reviewed}`, l: 'cards reviewed' },
  ]

  const text = [
    `GeoCoach — ${new Date().toLocaleDateString('en-GB')} — level ${status.level}`,
    ...numbers.map((n) => `• ${n.v} ${n.l}`),
    `Gate: ${status.gate.map((g) => `${g.label} ${g.value}`).join(' | ')}`,
    'Priorities for tomorrow:',
    ...priorities.slice(0, 3).map((p, i) => `${i + 1}. ${p}`),
  ].join('\n')

  return (
    <div className="card stack">
      <h2>Today</h2>
      <div className="stats-row">
        {numbers.map((n) => (
          <div key={n.l} className="stat">
            <span className="stat-num">{n.v}</span>
            <span className="stat-label">{n.l}</span>
          </div>
        ))}
      </div>
      <h2>Priorities for tomorrow</h2>
      <ol style={{ margin: 0 }}>
        {priorities.slice(0, 3).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ol>
      <div className="row wrap">
        <button
          className="btn"
          onClick={async () => {
            await navigator.clipboard.writeText(text)
            setCopied(true)
          }}
        >
          {copied ? '✓ Copied' : 'Copy the summary for the coach'}
        </button>
        <a className="btn ghost" href={href('stats')}>
          Open stats
        </a>
      </div>
    </div>
  )
}

export default function SessionPage() {
  useTrainingClock()
  const s = useSettings()
  const session = s?.session
  const plan = session ? sessionPlan(session.minutes) : []
  const block = session && !session.finished ? plan[session.index] : undefined
  const left = useCountdown(block && session ? session.blockStartedAt + block.minutes * 60_000 : null)

  if (!s) return <p className="muted">Loading…</p>
  if (!session)
    return (
      <section className="stack">
        <p>No session running.</p>
        <a className="btn" href={href('')}>
          Back to the coach
        </a>
      </section>
    )

  const end = async () => {
    if (session.finished || confirm('End the session now?')) {
      await setSetting('session', null)
      go('')
    }
  }

  if (session.finished || !block)
    return (
      <section className="stack">
        <h1>Session done 💪</h1>
        <SessionSummary />
        <button className="btn ghost" onClick={end}>
          Close the session
        </button>
      </section>
    )

  const timeUp = left <= 0
  return (
    <section>
      <div className={'session-bar' + (timeUp ? ' done' : '')}>
        <div>
          <div className="small muted">
            Block {session.index + 1}/{plan.length} · {session.minutes} min session
          </div>
          <strong>{block.title}</strong>
        </div>
        <span className="session-clock" role="timer">
          {timeUp ? "Time's up" : fmtClock(left)}
        </span>
        <div className="row">
          <button className={'btn' + (timeUp ? '' : ' ghost')} onClick={() => nextBlock(session)}>
            {session.index === plan.length - 1 ? 'Finish' : 'Next block →'}
          </button>
          <button className="btn ghost small" onClick={end} aria-label="End the session">
            ✕
          </button>
        </div>
      </div>
      <p className="muted small" style={{ marginTop: 0 }}>
        {block.hint}
      </p>
      <BlockBody key={session.index} block={block} />
    </section>
  )
}
