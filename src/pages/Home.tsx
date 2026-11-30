import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { useSettings } from '../db/settings'
import { dayKey, levelStatus, streakDays } from '../logic/progress'
import { sessionPlan } from '../logic/session'
import { currentModule, moduleProgress } from './Learn'
import { startSession } from './Session'
import { Meter, useKeys } from '../components/ui'
import { go, href } from '../router'

export default function Home() {
  const settings = useSettings()
  const data = useLiveQuery(async () => {
    const [cards, attempts, days] = await Promise.all([db.cards.toArray(), db.attempts.toArray(), db.days.toArray()])
    const status = levelStatus(attempts, cards)
    return {
      status,
      due: cards.filter((c) => c.due <= Date.now()).length,
      current: currentModule(moduleProgress(cards), status.level),
      streak: streakDays(days, Date.now()),
      todayMin: Math.round((days.find((d) => d.date === dayKey(Date.now()))?.seconds ?? 0) / 60),
    }
  }, [])
  const [choice, setChoice] = useState<60 | 120 | null>(null)
  const minutes = choice ?? settings?.sessionMinutes ?? 60
  const active = settings?.session

  useKeys(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        if (active) go('session')
        else void startSession(minutes)
      }
    },
    [active, minutes],
  )

  if (!data || !settings) return <p className="muted">Loading…</p>
  const { status } = data

  return (
    <section className="stack">
      <h1>Today's coach</h1>

      <div className="stats-row">
        <div className="stat">
          <span className="stat-num">Level {status.level}</span>
          <span className="stat-label">{['', 'right continent', 'right country', 'right region'][status.level]}</span>
        </div>
        <div className="stat">
          <span className="stat-num">{data.streak} 🔥</span>
          <span className="stat-label">day streak</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            {data.todayMin}/{settings.sessionMinutes}
          </span>
          <span className="stat-label">minutes today</span>
          <Meter value={data.todayMin / settings.sessionMinutes} label="minutes today" />
        </div>
      </div>

      <div className="card stack">
        <h2>Gate to level {status.level + 1}</h2>
        {status.gate.map((g) => (
          <div key={g.label} className="stack" style={{ gap: '0.2rem' }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="small">
                {g.ok ? '✓ ' : ''}
                {g.label}
              </span>
              <span className="small muted">{g.value}</span>
            </div>
            <Meter value={g.progress} label={g.label} />
          </div>
        ))}
      </div>

      <div className="card stack">
        <h2>Today's session</h2>
        {active ? (
          <button className="btn big" onClick={() => go('session')}>
            Resume my {active.minutes} min session <kbd>Enter</kbd>
          </button>
        ) : (
          <>
            <div className="row">
              {([60, 120] as const).map((m) => (
                <button key={m} className={'chip' + (minutes === m ? ' on' : '')} onClick={() => setChoice(m)}>
                  {m} min
                </button>
              ))}
            </div>
            <ul className="block-list">
              {sessionPlan(minutes).map((b) => (
                <li key={b.kind}>
                  <span>{b.title}</span>
                  <span className="muted">{b.minutes} min</span>
                </li>
              ))}
            </ul>
            <button className="btn big" onClick={() => startSession(minutes)}>
              Start <kbd>Enter</kbd>
            </button>
          </>
        )}
      </div>

      <div className="drill-links">
        <a className="btn ghost" href={href('cards')}>
          Cards <small>{data.due} due</small>
        </a>
        <a className="btn ghost" href={href(data.current ? 'learn/' + data.current.id : 'learn')}>
          Learn <small>{data.current ? `${data.current.code} ${data.current.title}` : 'all modules'}</small>
        </a>
        <a className="btn ghost" href={href('sprint')}>
          Script sprint <small>20 × 6 s</small>
        </a>
        <a className="btn ghost" href={href('elimination')}>
          Elimination <small>clues → country</small>
        </a>
        <a className="btn ghost" href={href('import')}>
          Import a game <small>GeoGuessr JSON</small>
        </a>
        <a className="btn ghost" href={href('stats')}>
          Stats <small>by stage</small>
        </a>
      </div>
    </section>
  )
}
