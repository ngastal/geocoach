import { useState } from 'react'
import { db } from '../db/db'

/** « Signaler une erreur » : ajoute une note dans la liste À vérifier. */
export default function ReportButton({ source }: { source: string }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)

  if (saved)
    return (
      <p className="muted small" role="status">
        Merci, c’est noté dans « À vérifier ».
      </p>
    )

  if (!open)
    return (
      <button className="btn ghost small" onClick={() => setOpen(true)}>
        ⚑ Signaler une erreur
      </button>
    )

  const save = async () => {
    if (!text.trim()) return
    await db.reports.add({ createdAt: Date.now(), source, text: text.trim(), done: false })
    setSaved(true)
  }

  return (
    <div className="report-box">
      <label className="small" htmlFor="report-text">
        Qu’est-ce qui ne va pas ? ({source})
      </label>
      <textarea id="report-text" rows={3} value={text} autoFocus onChange={(e) => setText(e.target.value)} />
      <div className="row">
        <button className="btn" onClick={save} disabled={!text.trim()}>
          Enregistrer
        </button>
        <button className="btn ghost" onClick={() => setOpen(false)}>
          Annuler
        </button>
      </div>
    </div>
  )
}
