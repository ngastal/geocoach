import { useMemo, useState } from 'react'
import { byIso, clustersOf, countries, findCountries, level1, normName } from '../content/content'
import { CONTINENTS, type Continent, type Country } from '../content/types'
import { href } from '../router'
import ReportButton from '../components/ReportButton'

export default function Countries({ iso }: { iso?: string }) {
  if (iso) {
    const c = byIso.get(iso.toUpperCase())
    if (c) return <CountryDetail c={c} />
  }
  return <CountryList />
}

function CountryList() {
  const [q, setQ] = useState('')
  const [cont, setCont] = useState<Continent | ''>('')
  const list = useMemo(() => {
    const nq = normName(q)
    return countries
      .filter((c) => !cont || c.continent === cont)
      .filter((c) => !nq || normName(c.country).includes(nq))
      .sort((a, b) => a.country.localeCompare(b.country, 'en'))
  }, [q, cont])

  return (
    <section className="stack">
      <h1>Country sheets</h1>
      <input
        type="search"
        className="input"
        placeholder="Search a country…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search a country"
      />
      <div className="chips">
        <button className={'chip' + (cont === '' ? ' on' : '')} onClick={() => setCont('')}>
          All
        </button>
        {CONTINENTS.map((c) => (
          <button key={c} className={'chip' + (cont === c ? ' on' : '')} onClick={() => setCont(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="muted small">{list.length} countries</p>
      <ul className="fiche-list">
        {list.map((c) => (
          <li key={c.iso2}>
            <a href={href('countries/' + c.iso2)}>
              <span>{c.country}</span>
              <span className={'tier tier-' + c.tier}>{c.tier}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>{value.trim() ? value : <span className="todo">To be completed</span>}</dd>
    </div>
  )
}

function CountryDetail({ c }: { c: Country }) {
  const groups = clustersOf(c.iso2)
  const oneLook = level1.oneLook.filter((o) => findCountries(o.country).some((x) => x.iso2 === c.iso2))
  return (
    <section className="stack">
      <a href={href('countries')} className="small">
        ← All countries
      </a>
      <h1>{c.country}</h1>
      <div className="row wrap">
        <span className="pill">{c.continent}</span>
        <span className={'tier tier-' + c.tier}>{c.tier}</span>
        <span className="pill">Drives on the {c.drive === 'L' ? 'left' : 'right'}</span>
      </div>

      <div className="card">
        <dl className="fields">
          <Field label="Script / language" value={c.script} />
          <Field label="Key clues" value={c.tells} />
          <Field label="Lines" value={c.lines} />
          <Field label="Plates" value={c.plates} />
          <Field label="Confused with" value={c.confused_with} />
        </dl>
        {c.confusedIso.length > 0 && (
          <div className="chips" style={{ marginTop: '0.75rem' }}>
            {c.confusedIso.map((i) => (
              <a key={i} className="chip" href={href('countries/' + i)}>
                {byIso.get(i)?.country}
              </a>
            ))}
          </div>
        )}
      </div>

      {oneLook.length > 0 && (
        <div className="card">
          <h2>One look</h2>
          <ul>
            {oneLook.map((o) => (
              <li key={o.tell}>{o.tell}</li>
            ))}
          </ul>
        </div>
      )}

      {groups.length > 0 && (
        <div className="card">
          <h2>Confusion groups</h2>
          {groups.map((g) => (
            <details key={g.id}>
              <summary>{g.name}</summary>
              <p className="muted small">Members: {g.members.join(', ')}</p>
              <ul>
                {g.discriminators.map((d) => (
                  <li key={d.clue}>
                    <strong>{d.clue}:</strong>{' '}
                    {Object.entries(d.values)
                      .map(([k, v]) => `${k} → ${v}`)
                      .join('; ')}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}

      <div className="row wrap">
        <a className="btn" href={c.plonkitUrl} target="_blank" rel="noreferrer">
          Open on Plonk It ↗
        </a>
        <ReportButton source={`Sheet ${c.country}`} />
      </div>
    </section>
  )
}
