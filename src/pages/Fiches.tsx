import { useMemo, useState } from 'react'
import { byIso, clustersOf, countries, findCountries, level1, normName } from '../content/content'
import { CONTINENTS, type Continent, type Country } from '../content/types'
import { href } from '../router'
import ReportButton from '../components/ReportButton'

export default function Fiches({ iso }: { iso?: string }) {
  if (iso) {
    const c = byIso.get(iso.toUpperCase())
    if (c) return <FicheDetail c={c} />
  }
  return <FicheList />
}

function FicheList() {
  const [q, setQ] = useState('')
  const [cont, setCont] = useState<Continent | ''>('')
  const list = useMemo(() => {
    const nq = normName(q)
    return countries
      .filter((c) => !cont || c.continent === cont)
      .filter((c) => !nq || normName(c.nameFr).includes(nq) || normName(c.country).includes(nq))
      .sort((a, b) => a.nameFr.localeCompare(b.nameFr, 'fr'))
  }, [q, cont])

  return (
    <section className="stack">
      <h1>Fiches pays</h1>
      <input
        type="search"
        className="input"
        placeholder="Chercher un pays…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Chercher un pays"
      />
      <div className="chips">
        <button className={'chip' + (cont === '' ? ' on' : '')} onClick={() => setCont('')}>
          Tous
        </button>
        {CONTINENTS.map((c) => (
          <button key={c} className={'chip' + (cont === c ? ' on' : '')} onClick={() => setCont(c)}>
            {c}
          </button>
        ))}
      </div>
      <p className="muted small">{list.length} pays</p>
      <ul className="fiche-list">
        {list.map((c) => (
          <li key={c.iso2}>
            <a href={href('fiches/' + c.iso2)}>
              <span>{c.nameFr}</span>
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
      <dd>{value.trim() ? value : <span className="todo">À compléter</span>}</dd>
    </div>
  )
}

function FicheDetail({ c }: { c: Country }) {
  const groups = clustersOf(c.iso2)
  const oneLook = level1.oneLook.filter((o) => findCountries(o.country).some((x) => x.iso2 === c.iso2))
  return (
    <section className="stack">
      <a href={href('fiches')} className="small">
        ← Toutes les fiches
      </a>
      <h1>
        {c.nameFr} <span className="muted small">({c.country})</span>
      </h1>
      <div className="row wrap">
        <span className="pill">{c.continent}</span>
        <span className={'tier tier-' + c.tier}>{c.tier}</span>
        <span className="pill">Conduite à {c.drive === 'L' ? 'gauche' : 'droite'}</span>
      </div>

      <div className="card">
        <p className="muted small">Texte de countries.json (rédigé en anglais par le coach).</p>
        <dl className="fields">
          <Field label="Écriture / langue" value={c.script} />
          <Field label="Indices clés" value={c.tells} />
          <Field label="Lignes" value={c.lines} />
          <Field label="Plaques" value={c.plates} />
          <Field label="Confondu avec" value={c.confused_with} />
        </dl>
        {c.confusedIso.length > 0 && (
          <div className="chips">
            {c.confusedIso.map((i) => (
              <a key={i} className="chip" href={href('fiches/' + i)}>
                {byIso.get(i)?.nameFr}
              </a>
            ))}
          </div>
        )}
      </div>

      {oneLook.length > 0 && (
        <div className="card">
          <h2>Un seul regard</h2>
          <ul>
            {oneLook.map((o) => (
              <li key={o.tell}>{o.tell}</li>
            ))}
          </ul>
        </div>
      )}

      {groups.length > 0 && (
        <div className="card">
          <h2>Groupes de confusion</h2>
          {groups.map((g) => (
            <details key={g.id}>
              <summary>{g.name}</summary>
              <p className="muted small">Membres : {g.members.join(', ')}</p>
              <ul>
                {g.discriminators.map((d) => (
                  <li key={d.clue}>
                    <strong>{d.clue} :</strong>{' '}
                    {Object.entries(d.values)
                      .map(([k, v]) => `${k} → ${v}`)
                      .join(' ; ')}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}

      <div className="row wrap">
        <a className="btn" href={c.plonkitUrl} target="_blank" rel="noreferrer">
          Voir sur Plonk It ↗
        </a>
        <ReportButton source={`Fiche ${c.nameFr}`} />
      </div>
    </section>
  )
}
