import { clusters, countries, level1 } from '../content/content'
import { href } from '../router'

export default function Home() {
  const samples = level1.scripts.reduce((n, s) => n + s.samples.length, 0)
  return (
    <section className="stack">
      <h1>Today's coach</h1>
      <div className="card">
        <p>
          <strong>Version V0 — foundation.</strong> The drills (cards, script sprint, elimination, game import) arrive
          in V1.
        </p>
        <p className="muted">Goal: go from a 13,769 average on A Community World to Master rank.</p>
      </div>

      <div className="stats-row">
        <div className="stat">
          <span className="stat-num">{countries.length}</span>
          <span className="stat-label">country sheets</span>
        </div>
        <div className="stat">
          <span className="stat-num">{clusters.length}</span>
          <span className="stat-label">confusion groups</span>
        </div>
        <div className="stat">
          <span className="stat-num">{samples}</span>
          <span className="stat-label">script samples</span>
        </div>
        <div className="stat">
          <span className="stat-num">{level1.oneLook.length}</span>
          <span className="stat-label">"one look" clues</span>
        </div>
      </div>

      <div className="row wrap">
        <a className="btn big" href={href('countries')}>
          Browse country sheets
        </a>
        <a className="btn big ghost" href={href('settings')}>
          Settings & backup
        </a>
      </div>
    </section>
  )
}
