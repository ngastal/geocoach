import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Attempt, type Game } from '../db/db'
import { countryName } from '../content/content'
import { clusterMastery, countryMastery, pct, roundAttempts, stageAccuracy, topConfusions } from '../logic/progress'
import { isMastered } from '../logic/srs'
import { Meter, plural } from '../components/ui'
import { href } from '../router'

const DAY = 86_400_000
const nf = new Intl.NumberFormat('en-US')
export const BASELINE = 13_769

function ScoreCurve({ games }: { games: Game[] }) {
  const pts = [...games].sort((a, b) => a.playedAt - b.playedAt)
  if (pts.length === 0) return <p className="muted">No A Community World game imported yet.</p>
  const W = 480
  const H = 220
  const pad = { l: 44, r: 12, t: 18, b: 30 }
  const max = 25_000
  const x = (i: number) => pad.l + (pts.length === 1 ? (W - pad.l - pad.r) / 2 : (i * (W - pad.l - pad.r)) / (pts.length - 1))
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  const ticks = [0, 5000, 10000, 15000, 20000, 25000]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="A Community World scores over time">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="grid" />
          <text x={pad.l - 6} y={y(t) + 4} className="axis" textAnchor="end">
            {t / 1000}k
          </text>
        </g>
      ))}
      <line x1={pad.l} x2={W - pad.r} y1={y(BASELINE)} y2={y(BASELINE)} className="ref" />
      <text x={W - pad.r} y={y(BASELINE) - 5} className="axis" textAnchor="end">
        Baseline {nf.format(BASELINE)}
      </text>
      {pts.length > 1 && <polyline className="series" points={pts.map((g, i) => `${x(i)},${y(g.totalScore)}`).join(' ')} />}
      {pts.map((g, i) => (
        <g key={g.token} className="pt">
          <circle cx={x(i)} cy={y(g.totalScore)} r={14} className="hit" />
          <circle cx={x(i)} cy={y(g.totalScore)} r={5} className="dot" />
          <title>
            {new Date(g.playedAt).toLocaleDateString('en-GB')}: {nf.format(g.totalScore)} pts
          </title>
        </g>
      ))}
      <text x={pad.l} y={H - 8} className="axis">
        {new Date(pts[0]!.playedAt).toLocaleDateString('en-GB')}
      </text>
      {pts.length > 1 && (
        <text x={W - pad.r} y={H - 8} className="axis" textAnchor="end">
          {new Date(pts[pts.length - 1]!.playedAt).toLocaleDateString('en-GB')}
        </text>
      )}
    </svg>
  )
}

function AccuracyTable({ attempts }: { attempts: Attempt[] }) {
  const now = Date.now()
  const rounds = roundAttempts(attempts)
  const periods = [
    { label: '7 days', list: rounds.filter((a) => a.at >= now - 7 * DAY) },
    { label: '30 days', list: rounds.filter((a) => a.at >= now - 30 * DAY) },
    { label: 'All', list: rounds },
  ].map((p) => ({ ...p, acc: stageAccuracy(p.list) }))
  const sprint = attempts.filter((a) => a.exercise === 'sprint')
  const sprintAcc = sprint.length ? sprint.filter((a) => a.ok).length / sprint.length : null
  const geo = rounds.filter((a) => a.exercise === 'geoguessr' && a.regionPts !== undefined)
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Stage</th>
            {periods.map((p) => (
              <th key={p.label} className="num">
                {p.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rounds (drills + imported)</td>
            {periods.map((p) => (
              <td key={p.label} className="num">
                {p.list.length}
              </td>
            ))}
          </tr>
          <tr>
            <td>Right continent</td>
            {periods.map((p) => (
              <td key={p.label} className="num">
                {pct(p.acc.continent)}
              </td>
            ))}
          </tr>
          <tr>
            <td>Right country</td>
            {periods.map((p) => (
              <td key={p.label} className="num">
                {pct(p.acc.country)}
              </td>
            ))}
          </tr>
          <tr>
            <td>Region (GeoGuessr pts / round)</td>
            {periods.map((p) => {
              const g = p.list.filter((a) => geo.includes(a))
              return (
                <td key={p.label} className="num">
                  {g.length ? nf.format(Math.round(g.reduce((s, a) => s + a.regionPts!, 0) / g.length)) : '—'}
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
      <p className="muted small">Script sprint, all time: {pct(sprintAcc)} right over {plural(sprint.length, 'sample')}.</p>
    </div>
  )
}

export default function StatsPage() {
  const data = useLiveQuery(async () => {
    const [attempts, games, cards] = await Promise.all([db.attempts.toArray(), db.games.toArray(), db.cards.toArray()])
    return { attempts, games, cards }
  }, [])
  if (!data) return <p className="muted">Loading…</p>
  const { attempts, games, cards } = data
  const confusions = topConfusions(attempts)
  const weakest = [...countryMastery(attempts)]
    .filter(([, m]) => m.n >= 3)
    .sort((a, b) => a[1].acc - b[1].acc)
    .slice(0, 10)
  const groups = clusterMastery(attempts)
  const acw = games.filter((g) => /community world/i.test(g.mapName))

  return (
    <section className="stack">
      <h1>Stats</h1>

      <div className="card">
        <h2>Accuracy by stage</h2>
        <AccuracyTable attempts={attempts} />
      </div>

      <div className="card">
        <h2>A Community World scores</h2>
        <ScoreCurve games={acw} />
        {acw.length > 0 && (
          <p className="muted small">
            Average {nf.format(Math.round(acw.reduce((s, g) => s + g.totalScore, 0) / acw.length))} over {plural(acw.length, 'game')} ·{' '}
            <a href={href('import')}>all games</a>
          </p>
        )}
      </div>

      <div className="grid2">
        <div className="card">
          <h2>Top 10 confusions</h2>
          {confusions.length === 0 ? (
            <p className="muted">No confusion recorded yet.</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Real</th>
                  <th>You said</th>
                  <th className="num">×</th>
                </tr>
              </thead>
              <tbody>
                {confusions.map((c) => (
                  <tr key={c.trueIso + c.answerIso}>
                    <td>
                      <a href={href('countries/' + c.trueIso)}>{countryName(c.trueIso)}</a>
                    </td>
                    <td>{countryName(c.answerIso)}</td>
                    <td className="num">{c.n}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card">
          <h2>Weakest countries</h2>
          <p className="muted small">Last 20 rounds per country, at least 3. Weak ones are drawn twice as often.</p>
          {weakest.length === 0 ? (
            <p className="muted">Not enough rounds yet.</p>
          ) : (
            <table className="table">
              <tbody>
                {weakest.map(([iso, m]) => (
                  <tr key={iso}>
                    <td>
                      <a href={href('countries/' + iso)}>{countryName(iso)}</a>
                    </td>
                    <td className="num">{pct(m.acc)}</td>
                    <td className="num muted">{m.n} rounds</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Confusion groups</h2>
        <table className="table">
          <tbody>
            {groups.map((g) => (
              <tr key={g.id}>
                <td>{g.name}</td>
                <td style={{ width: '30%' }}>
                  <Meter value={g.acc ?? 0} label={g.name} />
                </td>
                <td className="num">{pct(g.acc)}</td>
                <td className="num muted">{g.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Cards</h2>
        <p style={{ margin: 0 }}>
          {plural(cards.length, 'card')} in your deck · {cards.filter(isMastered).length} mastered (≥ 7 days) ·{' '}
          {cards.filter((c) => c.due <= Date.now()).length} due now · {cards.filter((c) => c.origin === 'mistake').length} from your mistakes
        </p>
      </div>
    </section>
  )
}
