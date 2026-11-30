import { useEffect, useRef, useState } from 'react'
import { setSetting, useSettings } from '../db/settings'
import { BackupError, downloadJson, exportAll, importAll, parseBackup, resetAll } from '../db/backup'

export default function Reglages() {
  const s = useSettings()
  const [key, setKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const savedKey = s?.googleKey
  useEffect(() => {
    if (savedKey !== undefined) setKey(savedKey)
  }, [savedKey])

  if (!s) return <p className="muted">Chargement…</p>

  const month = new Date().toISOString().slice(0, 7)
  const loads = s.svLoads[month] ?? 0

  const doExport = async () => {
    const data = await exportAll()
    downloadJson(`geocoach-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, data)
    setMsg({ ok: true, text: 'Sauvegarde téléchargée (sans ta clé Google).' })
  }

  const doImport = async (file: File) => {
    try {
      const backup = parseBackup(await file.text())
      const total = Object.values(backup.tables).reduce((n, t) => n + t.length, 0)
      if (!confirm(`Remplacer toutes tes données actuelles par cette sauvegarde (${total} éléments) ?`)) return
      const counts = await importAll(backup)
      setMsg({ ok: true, text: `Sauvegarde importée : ${counts.cards ?? 0} cartes, ${counts.games ?? 0} parties, ${counts.attempts ?? 0} réponses.` })
    } catch (e) {
      setMsg({ ok: false, text: e instanceof BackupError ? e.message : 'Import impossible.' })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const doReset = async () => {
    if (!confirm('Tout effacer (cartes, parties, stats, notes) ? Exporte une sauvegarde avant si tu veux la garder.')) return
    await resetAll(true)
    setMsg({ ok: true, text: 'Données effacées. Ta clé Google est conservée.' })
  }

  return (
    <section className="stack">
      <h1>Réglages</h1>
      {msg && (
        <p className={msg.ok ? 'notice ok' : 'notice err'} role="status">
          {msg.text}
        </p>
      )}

      <div className="card stack">
        <h2>Clé Google Maps</h2>
        <p className="muted small">
          Sert uniquement aux exercices Street View (V2). Elle reste dans ce navigateur, n’est jamais exportée ni
          envoyée ailleurs qu’à Google.
        </p>
        <div className="row">
          <input
            className="input"
            type={showKey ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Colle ta clé ici"
            autoComplete="off"
            spellCheck={false}
            aria-label="Clé Google Maps"
          />
          <button className="btn ghost" onClick={() => setShowKey(!showKey)}>
            {showKey ? 'Masquer' : 'Afficher'}
          </button>
        </div>
        <div className="row">
          <button
            className="btn"
            disabled={key.trim() === s.googleKey}
            onClick={async () => {
              await setSetting('googleKey', key.trim())
              setMsg({ ok: true, text: key.trim() ? 'Clé enregistrée.' : 'Clé supprimée.' })
            }}
          >
            Enregistrer la clé
          </button>
          <span className="muted small">{s.googleKey ? '✓ Clé enregistrée' : 'Aucune clé'}</span>
        </div>
        <p className="small">
          Chargements Street View ce mois-ci : <strong>{loads}</strong> / 5 000 gratuits
        </p>
      </div>

      <div className="card stack">
        <h2>Séance</h2>
        <div className="row">
          <span>Durée par défaut :</span>
          {([60, 120] as const).map((m) => (
            <button key={m} className={'chip' + (s.sessionMinutes === m ? ' on' : '')} onClick={() => setSetting('sessionMinutes', m)}>
              {m} min
            </button>
          ))}
        </div>
        <div className="row">
          <span>Thème :</span>
          {(['auto', 'clair', 'sombre'] as const).map((t) => (
            <button key={t} className={'chip' + (s.theme === t ? ' on' : '')} onClick={() => setSetting('theme', t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h2>Sauvegarde</h2>
        <p className="muted small">Un fichier JSON avec toutes tes données (à garder ou à envoyer au coach).</p>
        <div className="row wrap">
          <button className="btn" onClick={doExport}>
            Exporter mes données
          </button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>
            Importer une sauvegarde…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
          />
        </div>
      </div>

      <div className="card stack">
        <h2>Réinitialisation</h2>
        <button className="btn danger" onClick={doReset}>
          Tout effacer
        </button>
      </div>
    </section>
  )
}
