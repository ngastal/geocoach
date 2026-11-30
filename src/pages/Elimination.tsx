import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { clustersOf } from '../content/content'
import type { Country } from '../content/types'
import { makeQuestion, type EliminationQuestion } from '../logic/elimination'
import { weakCountries } from '../logic/progress'
import { continentOf } from '../logic/worldContinents'
import { recordAttempt, useTrainingClock } from '../db/training'
import { Choices, Feedback, NextHint, TimerBar, useCountdown, useKeys, type ChoiceState } from '../components/ui'
import ReportButton from '../components/ReportButton'

const SECONDS = 15

function Sheet({ c }: { c: Country }) {
  return (
    <p className="small">
      <strong>{c.country}</strong> — drives on the {c.drive === 'L' ? 'left' : 'right'} · {c.script} · Lines: {c.lines} · Plates:{' '}
      {c.plates} · {c.tells}{' '}
      <a href={c.plonkitUrl} target="_blank" rel="noreferrer">
        Plonk It ↗
      </a>
    </p>
  )
}

/** "What you should have checked": the shared group's discriminators, else the sheet fields. */
function shouldCheck(target: Country, chosen: Country | undefined): string {
  const shared = clustersOf(target.iso2).find((cl) => !chosen || clustersOf(chosen.iso2).some((x) => x.id === cl.id))
  if (shared) return `${shared.discriminators.map((d) => d.clue).join(', ')} (group: ${shared.name})`
  return 'driving side, lines, plates, script'
}

/** Elimination (SPEC §5.4): clues → country among 4, 15 s. */
export function EliminationDrill() {
  const weak = useLiveQuery(async () => weakCountries(await db.attempts.toArray()), [])
  const [q, setQ] = useState<EliminationQuestion | null>(null)
  const [shownAt, setShownAt] = useState(0)
  const [picked, setPicked] = useState<number | 'timeout' | null>(null)
  const [frozen, setFrozen] = useState(0)
  const [score, setScore] = useState({ n: 0, ok: 0 })
  const left = useCountdown(q && picked === null ? shownAt + SECONDS * 1000 : null)

  const next = () => {
    setQ(makeQuestion(weak ?? new Set()))
    setPicked(null)
    setShownAt(Date.now())
  }

  useEffect(() => {
    if (weak && !q) next()
  }, [weak])

  const answer = (k: number | null) => {
    if (!q || picked !== null) return
    const chosen = k === null ? undefined : q.options[k]
    const countryOk = chosen?.iso2 === q.target.iso2
    setFrozen(left)
    setPicked(k === null ? 'timeout' : k)
    setScore((s) => ({ n: s.n + 1, ok: s.ok + (countryOk ? 1 : 0) }))
    void recordAttempt({
      exercise: 'elimination',
      trueIso: q.target.iso2,
      answerIso: chosen?.iso2,
      continentOk: chosen ? continentOf(chosen.iso2) === q.target.continent : false,
      countryOk,
      ms: Date.now() - shownAt,
      detail: q.clues.map((c) => c.text).join(' + '),
    })
  }

  useEffect(() => {
    if (q && picked === null && left <= 0) answer(null)
  }, [left])

  useKeys(
    (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && picked !== null) {
        e.preventDefault()
        next()
      }
    },
    [picked, weak],
  )

  if (!q) return <p className="muted">Loading…</p>

  const chosen = typeof picked === 'number' ? q.options[picked] : undefined
  const ok = chosen?.iso2 === q.target.iso2
  const contOk = chosen ? continentOf(chosen.iso2) === q.target.continent : false
  const decisive = q.clues.find((c) => c.decisive)
  const states: ChoiceState[] | undefined =
    picked === null
      ? undefined
      : q.options.map((o, k) => (o === q.target ? (k === picked ? 'right' : 'answer') : k === picked ? 'wrong' : 'dim'))

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="muted small">
          {score.ok}/{score.n} right this run
        </span>
        <span className="muted small">
          <kbd>1</kbd>–<kbd>4</kbd> answer · <kbd>Space</kbd> next
        </span>
      </div>
      <TimerBar left={picked === null ? left : frozen} total={SECONDS} />
      <ul className="stack" style={{ margin: 0, paddingLeft: '1.2rem', gap: '0.3rem' }}>
        {q.clues.map((c) => (
          <li key={c.text} className="prompt" style={{ fontSize: '1.05rem' }}>
            {c.text}
          </li>
        ))}
      </ul>
      <Choices options={q.options.map((o) => o.country)} states={states} disabled={picked !== null} onPick={(k) => answer(k)} />
      {picked !== null && (
        <>
          <Feedback
            ok={ok}
            lines={[
              <>
                {ok ? '✓' : '✗'} {ok ? q.target.country : `It was ${q.target.country}`}
                {chosen && !ok ? ` (you said ${chosen.country})` : picked === 'timeout' ? ' (time out)' : ''} · Continent{' '}
                {contOk ? '✓' : '✗'} · Country {ok ? '✓' : '✗'}
              </>,
              decisive ? `Decisive clue: ${decisive.text}` : null,
              `Check next time: ${shouldCheck(q.target, chosen)}`,
            ].filter(Boolean)}
            details={
              <div className="stack" style={{ gap: '0.25rem' }}>
                <Sheet c={q.target} />
                {chosen && !ok && <Sheet c={chosen} />}
                <ReportButton source={`Elimination ${q.target.country}`} />
              </div>
            }
          />
          <div className="row">
            <button className="btn" onClick={next}>
              Next
            </button>
            <NextHint />
          </div>
        </>
      )}
    </div>
  )
}

export default function EliminationPage() {
  useTrainingClock()
  return (
    <section className="stack">
      <h1>Elimination</h1>
      <p className="muted small">Read the clues, pick the country. The other options come from the same confusion group.</p>
      <EliminationDrill />
    </section>
  )
}
