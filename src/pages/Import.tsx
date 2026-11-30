import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Game, type Round } from '../db/db'
import { countryName } from '../content/content'
import { deleteGame, importPasted, type ImportReport } from '../db/importGames'
import { averageScore } from '../logic/geoguessr'
import { continentOf } from '../logic/worldContinents'
import { plural } from '../components/ui'

const nf = new Intl.NumberFormat('en-US')
const name = countryName

/** Paste zone + result (used on the Import page and in the session's game block). */
export function ImportPanel() {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [reports, setReports] = useState<ImportReport[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setBusy(true)
    setError(null)
    try {
      setReports(await importPasted(text))
      setText('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Import failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card stack">
      <h2>Import a game</h2>
      <ol className="small" style={{ margin: 0, paddingLeft: '1.2rem' }}>
        <li>
          In your usual Chrome (logged in to GeoGuessr), open <code>https://www.geoguessr.com/api/v3/games/&lt;game code&gt;</code>
          . The code is the end of the game's URL.
        </li>
        <li>
          Select all (<kbd>Ctrl</kbd>+<kbd>A</kbd>), copy (<kbd>Ctrl</kbd>+<kbd>C</kbd>), paste below. You can paste several games
          one after another.
        </li>
      </ol>
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='{"token":"…","rounds":[…],"player":{…}}'
        spellCheck={false}
        aria-label="GeoGuessr game JSON"
      />
      <div className="row">
        <button className="btn" onClick={run} disabled={!text.trim() || busy}>
          {busy ? 'Importing…' : 'Import'}
        </button>
        {busy && <span className="muted small">Loading the world map (first time only)…</span>}
      </div>
      {error && <p className="notice err">{error}</p>}
      {reports?.map((r, i) => (
        <p key={i} className={'notice ' + (r.status === 'error' ? 'err' : 'ok')}>
          {r.status === 'imported' &&
            `✓ ${r.mapName} — ${nf.format(r.totalScore)} pts, ${plural(r.rounds?.length ?? 0, 'round')}, ${r.rounds?.filter((x) => x.countryOk).length} right.`}
          {r.status === 'already' && `Already imported: ${r.mapName} — ${nf.format(r.totalScore)} pts (${r.token}).`}
          {r.status === 'error' && `✗ ${r.message}`}
        </p>
      ))}
    </div>
  )
}

function RoundsTable({ rounds }: { rounds: Round[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Real</th>
            <th>Your guess</th>
            <th>Cont.</th>
            <th>Country</th>
            <th className="num">Distance</th>
            <th className="num">Points</th>
            <th className="num">Time</th>
          </tr>
        </thead>
        <tbody>
          {rounds.map((r) => {
            const contOk = r.trueIso && r.guessIso ? continentOf(r.trueIso) === continentOf(r.guessIso) : false
            const ok = r.trueIso !== undefined && r.trueIso === r.guessIso
            return (
              <tr key={r.id}>
                <td>{r.index + 1}</td>
                <td>{name(r.trueIso)}</td>
                <td>{r.guessIso ? name(r.guessIso) : r.guessLat === undefined ? 'no guess' : 'ocean'}</td>
                <td className={contOk ? 'yes' : 'no'}>{contOk ? '✓' : '✗'}</td>
                <td className={ok ? 'yes' : 'no'}>{ok ? '✓' : '✗'}</td>
                <td className="num">{r.distanceKm !== undefined ? `${nf.format(Math.round(r.distanceKm))} km` : '—'}</td>
                <td className="num">{nf.format(r.score)}</td>
                <td className="num">{r.timeS !== undefined ? `${r.timeS} s` : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function RoundNotes({ rounds }: { rounds: Round[] }) {
  return (
    <div className="stack" style={{ gap: '0.5rem' }}>
      {rounds.map((r) => (
        <label key={r.id} className="small stack" style={{ gap: '0.2rem' }}>
          <span>
            Round {r.index + 1} ({name(r.trueIso)}) — what I saw / why
          </span>
          <textarea
            rows={2}
            defaultValue={r.note ?? ''}
            onBlur={(e) => db.rounds.update(r.id!, { note: e.target.value.trim() || undefined })}
          />
        </label>
      ))}
    </div>
  )
}

function GameCard({ g }: { g: Game }) {
  const rounds = useLiveQuery(() => db.rounds.where('gameToken').equals(g.token).sortBy('index'), [g.token]) ?? []
  return (
    <details className="card">
      <summary>
        {new Date(g.playedAt).toLocaleDateString('en-GB')} · {g.mapName} · <strong>{nf.format(g.totalScore)}</strong> pts ·{' '}
        {rounds.filter((r) => r.trueIso && r.trueIso === r.guessIso).length}/{rounds.length} countries
      </summary>
      <div className="stack" style={{ marginTop: '0.5rem' }}>
        <RoundsTable rounds={rounds} />
        <RoundNotes rounds={rounds} />
        <div className="row wrap">
          <span className="muted small">
            {g.mode} · code {g.token}
          </span>
          <button
            className="btn danger small"
            onClick={() => confirm('Remove this game and its rounds from GeoCoach?') && deleteGame(g.token)}
          >
            Remove
          </button>
        </div>
      </div>
    </details>
  )
}

export default function ImportPage() {
  const games = useLiveQuery(() => db.games.orderBy('playedAt').reverse().toArray(), []) ?? []
  const byMap = new Map<string, Game[]>()
  for (const g of games) byMap.set(g.mapName, [...(byMap.get(g.mapName) ?? []), g])
  return (
    <section className="stack">
      <h1>GeoGuessr import</h1>
      <ImportPanel />
      {games.length > 0 && (
        <div className="card">
          <h2>Averages</h2>
          {[...byMap].map(([map, gs]) => (
            <p key={map} style={{ margin: '0.2rem 0' }}>
              {map}: <strong>{nf.format(averageScore(gs))}</strong> average over {plural(gs.length, 'game')}
            </p>
          ))}
        </div>
      )}
      {games.map((g) => (
        <GameCard key={g.token} g={g} />
      ))}
      <p className="muted small">"Review my missed rounds" (reopening the exact panorama) arrives with Street View in V2.</p>
    </section>
  )
}
