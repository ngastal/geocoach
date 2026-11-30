import { useState } from 'react'
import { db } from '../db/db'

/** "Report a mistake": adds a note to the To check list. */
export default function ReportButton({ source }: { source: string }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)

  if (saved)
    return (
      <p className="muted small" role="status">
        Thanks, saved to "To check".
      </p>
    )

  if (!open)
    return (
      <button className="btn ghost small" onClick={() => setOpen(true)}>
        ⚑ Report a mistake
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
        What's wrong? ({source})
      </label>
      <textarea id="report-text" rows={3} value={text} autoFocus onChange={(e) => setText(e.target.value)} />
      <div className="row">
        <button className="btn" onClick={save} disabled={!text.trim()}>
          Save
        </button>
        <button className="btn ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </div>
  )
}
