import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Global keyboard shortcuts (ignored while typing in a field). */
export function useKeys(handler: (e: KeyboardEvent) => void, deps: unknown[]): void {
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      ref.current(e)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, deps)
}

/** Seconds left until `endAt` (re-renders 4× per second). */
export function useCountdown(endAt: number | null): number {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (endAt === null) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [endAt])
  return endAt === null ? 0 : Math.max(0, (endAt - now) / 1000)
}

/** "1 game", "3 games" */
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function fmtClock(seconds: number): string {
  const s = Math.ceil(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/** Visible timer bar for timed drills. */
export function TimerBar({ left, total }: { left: number; total: number }) {
  const frac = total ? left / total : 0
  return (
    <div className="timer" role="timer" aria-label={`${Math.ceil(left)} seconds left`}>
      <div className={'timer-fill' + (frac < 0.25 ? ' low' : '')} style={{ width: `${frac * 100}%` }} />
      <span className="timer-text">{Math.ceil(left)} s</span>
    </div>
  )
}

export type ChoiceState = 'idle' | 'right' | 'wrong' | 'answer' | 'dim'

/** Multiple-choice buttons with 1–9 shortcuts. */
export function Choices({
  options,
  onPick,
  states,
  disabled,
  columns,
}: {
  options: string[]
  onPick: (i: number) => void
  states?: ChoiceState[]
  disabled?: boolean
  columns?: 1 | 2
}) {
  useKeys(
    (e) => {
      if (disabled) return
      const n = Number(e.key)
      if (n >= 1 && n <= options.length) {
        e.preventDefault()
        onPick(n - 1)
      }
    },
    [disabled, options, onPick],
  )
  return (
    <div className={'choices' + (columns === 1 ? ' one-col' : '')}>
      {options.map((o, i) => (
        <button key={o + i} className={'choice ' + (states?.[i] ?? 'idle')} onClick={() => onPick(i)} disabled={disabled}>
          <kbd>{i + 1}</kbd>
          <span>{o}</span>
        </button>
      ))}
    </div>
  )
}

/** Correction: max 3 lines on top, details folded below. */
export function Feedback({ ok, lines, details }: { ok: boolean; lines: ReactNode[]; details?: ReactNode }) {
  return (
    <div className={'feedback ' + (ok ? 'ok' : 'err')} role="status">
      {lines.slice(0, 3).map((l, i) => (
        <p key={i} className={i === 0 ? 'fb-head' : undefined}>
          {l}
        </p>
      ))}
      {details && (
        <details>
          <summary>Details</summary>
          {details}
        </details>
      )}
    </div>
  )
}

export function NextHint({ label = 'Next' }: { label?: string }) {
  return (
    <span className="muted small">
      <kbd>Space</kbd> {label}
    </span>
  )
}

export function Meter({ value, label }: { value: number; label?: string }) {
  return (
    <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={value} aria-label={label}>
      <div className="meter-fill" style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
    </div>
  )
}
