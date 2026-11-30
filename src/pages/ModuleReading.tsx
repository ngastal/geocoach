// Short reading for each module, straight from the data files.
import { clusters, countries, findCountries, level1 } from '../content/content'
import { href } from '../router'

function Table({ head, rows }: { head: string[]; rows: (string | undefined)[][] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c ?? <span className="todo">To be completed</span>}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CountryLink({ name }: { name: string }) {
  const c = findCountries(name)[0]
  return c ? <a href={href('countries/' + c.iso2)}>{name}</a> : <>{name}</>
}

export default function ModuleReading({ moduleId }: { moduleId: string }) {
  switch (moduleId) {
    case 'L1.1': {
      const groups = Object.entries(level1.drivingLeft).filter(([k, v]) => Array.isArray(v) && k !== 'traps') as [string, string[]][]
      return (
        <div className="stack">
          <p>
            <strong>Left-hand traffic.</strong> {level1.drivingLeft.rule}
          </p>
          {groups.map(([g, list]) => (
            <p key={g}>
              <strong>{g}:</strong>{' '}
              {list.map((n, i) => (
                <span key={n}>
                  {i > 0 && ', '}
                  <CountryLink name={n} />
                </span>
              ))}
            </p>
          ))}
          <div className="feedback err">
            {level1.drivingLeft.traps.map((t) => (
              <p key={t}>⚠ {t}</p>
            ))}
          </div>
        </div>
      )
    }
    case 'L1.2':
      return (
        <div className="stack">
          {level1.scripts.map((f) => (
            <details key={f.family}>
              <summary>
                {f.family} <span className="muted small">({f.countries.join(', ')})</span>
              </summary>
              <Table head={['Sample', 'Language', 'Country', 'Tell']} rows={f.samples.map((s) => [s.text, s.lang, s.country, s.tell])} />
            </details>
          ))}
        </div>
      )
    case 'L1.3':
      return <Table head={['Lines', 'Where']} rows={level1.lineZones.map((z) => [z.pattern, z.where])} />
    case 'L1.4':
      return <Table head={['Stop sign', 'Where']} rows={level1.stopWords.map((s) => [s.word, s.where])} />
    case 'L1.5':
      return (
        <div className="stack">
          <div className="feedback ok">
            <p>☀ {level1.sun.rule}</p>
            <p>⚠ {level1.sun.warning}</p>
            <p>{level1.sun.tip}</p>
          </div>
          <Table head={['Biome', 'Where']} rows={level1.biomes.map((b) => [b.name, b.where])} />
        </div>
      )
    case 'L1.6':
      return <Table head={['Camera', 'Tell', 'Where']} rows={level1.camera.map((c) => [c.name, c.tell, c.where])} />
    case 'L2.1':
      return <Table head={['Clue', 'Country']} rows={level1.oneLook.map((o) => [o.tell, o.country])} />
    case 'L2.2':
      return (
        <Table
          head={['Country', 'Key clues', 'Lines', 'Plates']}
          rows={countries.filter((c) => c.tier === 'Core').map((c) => [c.country, c.tells, c.lines, c.plates])}
        />
      )
    default: {
      const m = /^L2\.3\.(\d+)$/.exec(moduleId)
      const cl = m ? clusters[Number(m[1]) - 1] : undefined
      if (!cl) return null
      return (
        <div className="stack">
          <p>
            <strong>Members:</strong> {cl.members.join(', ')}
          </p>
          <p className="muted small">Why this group: {cl.why}</p>
          {cl.discriminators.map((d) => (
            <div key={d.clue}>
              <h3 className="small" style={{ margin: '0.5rem 0 0.25rem' }}>
                {d.clue}
              </h3>
              <Table head={['Country', 'Value']} rows={Object.entries(d.values)} />
            </div>
          ))}
        </div>
      )
    }
  }
}
