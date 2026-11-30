import { useLiveQuery } from 'dexie-react-hooks'
import { contentIssues } from '../content/content'
import { db } from '../db/db'

const AUTO = contentIssues()

export default function AVerifier() {
  const reports = useLiveQuery(() => db.reports.orderBy('createdAt').reverse().toArray(), []) ?? []
  const open = reports.filter((r) => !r.done)
  const done = reports.filter((r) => r.done)

  return (
    <section className="stack">
      <h1>À vérifier</h1>
      <p className="muted">Tes signalements et les trous repérés dans les fiches. À relire avec le coach.</p>

      <div className="card">
        <h2>Mes signalements ({open.length})</h2>
        {open.length === 0 && <p className="muted">Rien pour l’instant. Utilise « ⚑ Signaler une erreur » sur une fiche.</p>}
        <ul className="report-list">
          {open.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.source}</strong>
                <span className="muted small"> — {new Date(r.createdAt).toLocaleDateString('fr-FR')}</span>
                <p>{r.text}</p>
              </div>
              <button className="btn ghost small" onClick={() => db.reports.update(r.id!, { done: true })}>
                ✓ Traité
              </button>
            </li>
          ))}
        </ul>
        {done.length > 0 && (
          <details>
            <summary>Traités ({done.length})</summary>
            <ul className="report-list">
              {done.map((r) => (
                <li key={r.id}>
                  <div>
                    <strong>{r.source}</strong>
                    <p className="muted">{r.text}</p>
                  </div>
                  <button className="btn ghost small" onClick={() => db.reports.delete(r.id!)}>
                    Supprimer
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div className="card">
        <h2>Repéré automatiquement ({AUTO.length})</h2>
        <ul>
          {AUTO.map((i, k) => (
            <li key={k}>
              <span className="muted small">{i.source} :</span> {i.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
