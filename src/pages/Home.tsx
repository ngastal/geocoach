import { clusters, countries, level1 } from '../content/content'
import { href } from '../router'

export default function Home() {
  const samples = level1.scripts.reduce((n, s) => n + s.samples.length, 0)
  return (
    <section className="stack">
      <h1>Coach du jour</h1>
      <div className="card">
        <p>
          <strong>Version V0 — socle.</strong> Les exercices (cartes, sprint écritures, élimination, import de
          parties) arrivent en V1.
        </p>
        <p className="muted">Objectif : passer de 13 769 de moyenne sur A Community World au rang Master.</p>
      </div>

      <div className="stats-row">
        <div className="stat">
          <span className="stat-num">{countries.length}</span>
          <span className="stat-label">fiches pays</span>
        </div>
        <div className="stat">
          <span className="stat-num">{clusters.length}</span>
          <span className="stat-label">groupes de confusion</span>
        </div>
        <div className="stat">
          <span className="stat-num">{samples}</span>
          <span className="stat-label">échantillons d’écriture</span>
        </div>
        <div className="stat">
          <span className="stat-num">{level1.oneLook.length}</span>
          <span className="stat-label">indices « un seul regard »</span>
        </div>
      </div>

      <div className="row wrap">
        <a className="btn big" href={href('fiches')}>
          Parcourir les fiches pays
        </a>
        <a className="btn big ghost" href={href('reglages')}>
          Réglages et sauvegarde
        </a>
      </div>
    </section>
  )
}
