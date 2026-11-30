import { useEffect, useRef, useState } from 'react'
import { setSetting, useSettings } from '../db/settings'
import { BackupError, downloadJson, exportAll, importAll, parseBackup, resetAll } from '../db/backup'

export default function SettingsPage() {
  const s = useSettings()
  const [key, setKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const savedKey = s?.googleKey
  useEffect(() => {
    if (savedKey !== undefined) setKey(savedKey)
  }, [savedKey])

  if (!s) return <p className="muted">Loading…</p>

  const month = new Date().toISOString().slice(0, 7)
  const loads = s.svLoads[month] ?? 0

  const doExport = async () => {
    const data = await exportAll()
    downloadJson(`geocoach-backup-${new Date().toISOString().slice(0, 10)}.json`, data)
    setMsg({ ok: true, text: 'Backup downloaded (without your Google key).' })
  }

  const doImport = async (file: File) => {
    try {
      const backup = parseBackup(await file.text())
      const total = Object.values(backup.tables).reduce((n, t) => n + t.length, 0)
      if (!confirm(`Replace all your current data with this backup (${total} items)?`)) return
      const counts = await importAll(backup)
      setMsg({
        ok: true,
        text: `Backup imported: ${counts.cards ?? 0} cards, ${counts.games ?? 0} games, ${counts.attempts ?? 0} answers.`,
      })
    } catch (e) {
      setMsg({ ok: false, text: e instanceof BackupError ? e.message : 'Import failed.' })
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const doReset = async () => {
    if (!confirm('Erase everything (cards, games, stats, notes)? Export a backup first if you want to keep it.')) return
    await resetAll(true)
    setMsg({ ok: true, text: 'Data erased. Your Google key was kept.' })
  }

  return (
    <section className="stack">
      <h1>Settings</h1>
      {msg && (
        <p className={msg.ok ? 'notice ok' : 'notice err'} role="status">
          {msg.text}
        </p>
      )}

      <div className="card stack">
        <h2>Google Maps key</h2>
        <p className="muted small">
          Only used by the Street View drills (V2). It stays in this browser, is never exported, and is only sent to
          Google.
        </p>
        <div className="row">
          <input
            className="input"
            type={showKey ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Paste your key here"
            autoComplete="off"
            spellCheck={false}
            aria-label="Google Maps key"
          />
          <button className="btn ghost" onClick={() => setShowKey(!showKey)}>
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
        <div className="row">
          <button
            className="btn"
            disabled={key.trim() === s.googleKey}
            onClick={async () => {
              await setSetting('googleKey', key.trim())
              setMsg({ ok: true, text: key.trim() ? 'Key saved.' : 'Key removed.' })
            }}
          >
            Save key
          </button>
          <span className="muted small">{s.googleKey ? '✓ Key saved' : 'No key'}</span>
        </div>
        <p className="small">
          Street View loads this month: <strong>{loads}</strong> / 5,000 free
        </p>
      </div>

      <div className="card stack">
        <h2>Session</h2>
        <div className="row wrap">
          <span>Default length:</span>
          {([60, 120] as const).map((m) => (
            <button key={m} className={'chip' + (s.sessionMinutes === m ? ' on' : '')} onClick={() => setSetting('sessionMinutes', m)}>
              {m} min
            </button>
          ))}
        </div>
        <div className="row wrap">
          <span>Theme:</span>
          {(['auto', 'light', 'dark'] as const).map((t) => (
            <button key={t} className={'chip' + (s.theme === t ? ' on' : '')} onClick={() => setSetting('theme', t)}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="card stack">
        <h2>Backup</h2>
        <p className="muted small">One JSON file with all your data (to keep, or to send to the coach).</p>
        <div className="row wrap">
          <button className="btn" onClick={doExport}>
            Export my data
          </button>
          <button className="btn ghost" onClick={() => fileRef.current?.click()}>
            Import a backup…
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
        <h2>Reset</h2>
        <button className="btn danger" onClick={doReset}>
          Erase everything
        </button>
      </div>
    </section>
  )
}
