import { useEffect, useState } from 'react'
import { MODULES, type CardDef } from '../content/deck'
import { recordAttempt, useTrainingClock } from '../db/training'
import { sample } from '../logic/weighted'
import { Choices, Feedback, NextHint, TimerBar, useCountdown, useKeys, type ChoiceState } from '../components/ui'

const N = 20
const SECONDS = 6

interface Q {
  def: CardDef
  options: string[]
}

interface Result {
  q: Q
  picked: string | null
  ms: number
}

function newRun(): Q[] {
  const pool = MODULES.find((m) => m.id === 'L1.2')!.cards
  return sample(pool, N).map((def) => ({ def, options: sample(def.choices!, def.choices!.length) }))
}

/** Script sprint (SPEC §5.3): 20 samples, 6 s each, 4 close languages. */
export function SprintDrill() {
  const [run, setRun] = useState<Q[] | null>(null)
  const [i, setI] = useState(0)
  const [results, setResults] = useState<Result[]>([])
  const [shownAt, setShownAt] = useState(0)
  const [picked, setPicked] = useState<number | null | 'timeout'>(null)
  const [frozen, setFrozen] = useState(0)
  const deadline = run && picked === null ? shownAt + SECONDS * 1000 : null
  const left = useCountdown(deadline)
  const q = run?.[i]

  const answer = (p: number | null) => {
    if (!q || picked !== null) return
    const ms = Date.now() - shownAt
    const pickedText = p === null ? null : q.options[p]!
    const ok = pickedText === q.def.answer
    setFrozen(left)
    setPicked(p === null ? 'timeout' : p)
    setResults((r) => [...r, { q, picked: pickedText, ms }])
    void recordAttempt({
      exercise: 'sprint',
      trueIso: q.def.countryIso,
      ok,
      ms,
      detail: `${q.def.answer} ⇢ ${pickedText ?? 'timeout'}`,
    })
  }

  const next = () => {
    setPicked(null)
    setI((x) => x + 1)
    setShownAt(Date.now())
  }

  const start = () => {
    setRun(newRun())
    setI(0)
    setResults([])
    setPicked(null)
    setShownAt(Date.now())
  }

  useEffect(() => {
    if (deadline !== null && left <= 0) answer(null)
  }, [left, deadline])

  // Right answer: move on automatically after a short flash (cancelled if Space was pressed first).
  useEffect(() => {
    if (q && typeof picked === 'number' && q.options[picked] === q.def.answer) {
      const t = window.setTimeout(next, 700)
      return () => window.clearTimeout(t)
    }
  }, [picked, q])

  useKeys(
    (e) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      if (!run || i >= N) {
        e.preventDefault()
        start()
      } else if (picked !== null) {
        e.preventDefault()
        next()
      }
    },
    [run, i, picked],
  )

  if (!run)
    return (
      <div className="card stack">
        <p>
          {N} text samples, <strong>{SECONDS} seconds</strong> each. Pick the language with <kbd>1</kbd>–<kbd>4</kbd>.
        </p>
        <button className="btn big" onClick={start}>
          Start <kbd>Space</kbd>
        </button>
      </div>
    )

  if (!q) {
    const right = results.filter((r) => r.picked === r.q.def.answer)
    const avg = results.reduce((s, r) => s + r.ms, 0) / Math.max(1, results.length) / 1000
    const wrong = results.filter((r) => r.picked !== r.q.def.answer)
    return (
      <div className="card stack">
        <h2>
          {right.length}/{N} — average {avg.toFixed(1)} s
        </h2>
        {wrong.length > 0 && (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Sample</th>
                  <th>Answer</th>
                  <th>You said</th>
                  <th>Tell</th>
                </tr>
              </thead>
              <tbody>
                {wrong.map((r, k) => (
                  <tr key={k}>
                    <td>{r.q.def.big}</td>
                    <td>{r.q.def.answer}</td>
                    <td className="no">{r.picked ?? 'time out'}</td>
                    <td className="small">{r.q.def.explain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button className="btn big" onClick={start}>
          Another sprint <kbd>Space</kbd>
        </button>
      </div>
    )
  }

  const ok = picked !== null && picked !== 'timeout' && q.options[picked] === q.def.answer
  const states: ChoiceState[] | undefined =
    picked === null
      ? undefined
      : q.options.map((o, k) => (o === q.def.answer ? (k === picked ? 'right' : 'answer') : k === picked ? 'wrong' : 'dim'))

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="muted small">
          {i + 1}/{N}
        </span>
        <span className="muted small">{results.filter((r) => r.picked === r.q.def.answer).length} right</span>
      </div>
      <TimerBar left={picked === null ? left : frozen} total={SECONDS} />
      <p className="big-text">{q.def.big}</p>
      <Choices options={q.options} states={states} disabled={picked !== null} onPick={(k) => answer(k)} />
      {picked !== null && (
        <Feedback
          ok={ok}
          lines={[ok ? '✓ Right' : picked === 'timeout' ? `⏱ Time out — ${q.def.answer}` : `✗ ${q.def.answer}`, q.def.explain]}
        />
      )}
      {picked !== null && !ok && <NextHint />}
    </div>
  )
}

export default function SprintPage() {
  useTrainingClock()
  return (
    <section className="stack">
      <h1>Script sprint</h1>
      <SprintDrill />
    </section>
  )
}
