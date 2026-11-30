import { useLiveQuery } from 'dexie-react-hooks'
import { contentIssues } from '../content/content'
import { db } from '../db/db'

const AUTO = contentIssues()

export default function ToCheck() {
  const reports = useLiveQuery(() => db.reports.orderBy('createdAt').reverse().toArray(), []) ?? []
  const open = reports.filter((r) => !r.done)
  const done = reports.filter((r) => r.done)

  return (
    <section className="stack">
      <h1>To check</h1>
      <p className="muted">Your reports and the gaps found in the sheets. To review with the coach.</p>

      <div className="card">
        <h2>My reports ({open.length})</h2>
        {open.length === 0 && <p className="muted">Nothing yet. Use "⚑ Report a mistake" on a country sheet.</p>}
        <ul className="report-list">
          {open.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.source}</strong>
                <span className="muted small"> — {new Date(r.createdAt).toLocaleDateString('en-GB')}</span>
                <p>{r.text}</p>
              </div>
              <button className="btn ghost small" onClick={() => db.reports.update(r.id!, { done: true })}>
                ✓ Done
              </button>
            </li>
          ))}
        </ul>
        {done.length > 0 && (
          <details>
            <summary>Done ({done.length})</summary>
            <ul className="report-list">
              {done.map((r) => (
                <li key={r.id}>
                  <div>
                    <strong>{r.source}</strong>
                    <p className="muted">{r.text}</p>
                  </div>
                  <button className="btn ghost small" onClick={() => db.reports.delete(r.id!)}>
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div className="card">
        <h2>Found automatically ({AUTO.length})</h2>
        <ul>
          {AUTO.map((i, k) => (
            <li key={k}>
              <span className="muted small">{i.source}:</span> {i.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
