import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Card } from '../db/db'
import { getCardDef, shownChoices, type CardDef } from '../content/deck'
import { byIso } from '../content/content'
import { dueCards, rateCard, useTrainingClock } from '../db/training'
import type { Rating } from '../logic/srs'
import { Choices, useKeys, type ChoiceState } from '../components/ui'
import ReportButton from '../components/ReportButton'
import { href } from '../router'

const RATINGS: { r: Rating; label: string; key: string }[] = [
  { r: 'again', label: 'Again', key: '1' },
  { r: 'hard', label: 'Hard', key: '2' },
  { r: 'good', label: 'Good', key: '3' },
  { r: 'easy', label: 'Easy', key: '4' },
]

/** Due cards, one at a time: answer first, then rate. */
export function ReviewDrill({ inSession, onEmpty }: { inSession?: boolean; onEmpty?: ReactNode }) {
  const [queue, setQueue] = useState<Card[] | null>(null)
  const [reviewed, setReviewed] = useState(0)

  const refresh = useCallback(async () => setQueue(await dueCards()), [])
  useEffect(() => {
    void refresh()
    // Cards marked "Again" come back after 10 min: check every 30 s.
    const id = window.setInterval(() => void refresh(), 30_000)
    return () => window.clearInterval(id)
  }, [refresh])

  if (!queue) return <p className="muted">Loading…</p>
  const card = queue[0]
  if (!card)
    return (
      <div className="card stack">
        <h2>No cards due 🎉</h2>
        <p className="muted">
          {reviewed > 0 ? `${reviewed} cards reviewed. ` : ''}
          {inSession ? 'Move on to the next block when you are ready.' : 'Learn new cards or do a drill.'}
        </p>
        {onEmpty}
      </div>
    )

  return (
    <CardView
      key={card.id + ':' + card.reps}
      card={card}
      left={queue.length}
      onRated={async (r) => {
        await rateCard(card, r, inSession ?? true)
        setReviewed((n) => n + 1)
        await refresh()
      }}
    />
  )
}


function CardView({ card, left, onRated }: { card: Card; left: number; onRated: (r: Rating) => void }) {
  const def: CardDef | undefined = getCardDef(card.id)
  const [choices] = useState(() => (def ? shownChoices(def) : undefined))
  const [picked, setPicked] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)

  const isChoice = def?.kind === 'choice' && choices
  const correct = isChoice && picked !== null ? choices[picked] === def.answer : null
  const suggested: Rating = correct === false ? 'again' : 'good'

  useKeys(
    (e) => {
      if (!revealed) {
        if (!isChoice && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault()
          setRevealed(true)
        }
        return
      }
      const r = RATINGS.find((x) => x.key === e.key)
      if (r) {
        e.preventDefault()
        onRated(r.r)
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onRated(suggested)
      }
    },
    [revealed, isChoice, suggested, onRated],
  )

  if (!def)
    return (
      <div className="card stack">
        <p>This card no longer exists in the content (id {card.id}).</p>
        <button className="btn" onClick={() => db.cards.delete(card.id).then(() => onRated('good'))}>
          Remove it
        </button>
      </div>
    )

  const states: ChoiceState[] | undefined =
    isChoice && picked !== null
      ? choices.map((o, i) => (o === def.answer ? (i === picked ? 'right' : 'answer') : i === picked ? 'wrong' : 'dim'))
      : undefined

  const country = def.countryIso ? byIso.get(def.countryIso) : undefined

  return (
    <div className="card stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="muted small">{left} due</span>
        <span className="muted small">{card.reps === 0 ? 'New card' : `Interval ${Math.round(card.interval)} d`}</span>
      </div>
      <p className="prompt">{def.prompt}</p>
      {def.big && <p className="big-text">{def.big}</p>}

      {isChoice ? (
        <Choices
          options={choices}
          states={states}
          disabled={picked !== null}
          columns={choices.some((c) => c.length > 40) ? 1 : 2}
          onPick={(i) => {
            setPicked(i)
            setRevealed(true)
          }}
        />
      ) : (
        !revealed && (
          <button className="btn big" onClick={() => setRevealed(true)}>
            Show answer <kbd>Space</kbd>
          </button>
        )
      )}

      {revealed && (
        <>
          {isChoice ? (
            <p className={correct ? 'yes' : 'no'}>{correct ? '✓ Right' : `✗ Answer: ${def.answer}`}</p>
          ) : (
            <p className="answer-box">{def.answer}</p>
          )}
          {def.explain && <p className="muted small">{def.explain}</p>}
          <div className="ratings">
            {RATINGS.map((x) => (
              <button
                key={x.r}
                className={'btn' + (x.r === 'again' ? ' rate-again' : x.r === 'good' || x.r === 'easy' ? '' : ' ghost') + (x.r === suggested ? ' suggested' : '')}
                onClick={() => onRated(x.r)}
              >
                <span>{x.label}</span>
                <kbd>{x.key}</kbd>
              </button>
            ))}
          </div>
          <div className="row wrap">
            {country && (
              <a className="btn ghost small" href={country.plonkitUrl} target="_blank" rel="noreferrer">
                {country.country} on Plonk It ↗
              </a>
            )}
            <ReportButton source={`Card ${card.id}`} />
          </div>
        </>
      )}
    </div>
  )
}

export default function ReviewPage() {
  useTrainingClock()
  const total = useLiveQuery(() => db.cards.count(), []) ?? 0
  return (
    <section className="stack">
      <h1>Cards</h1>
      <p className="muted small">
        Answer first, then rate: <kbd>1</kbd> Again · <kbd>2</kbd> Hard · <kbd>3</kbd> Good · <kbd>4</kbd> Easy ·{' '}
        <kbd>Enter</kbd> suggested. {total} cards in your deck.
      </p>
      <ReviewDrill
        inSession={false}
        onEmpty={
          <a className="btn" href={href('learn')}>
            Learn new cards
          </a>
        }
      />
    </section>
  )
}
