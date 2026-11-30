// Simplified SM-2 (SPEC §6).
// Initial ease 2.5. Again → 1 day (10 min if inside a session), ease −0.2.
// Hard ×1.2, Good × ease, Easy × ease × 1.3. Mastered = interval ≥ 7 days.

export type Rating = 'again' | 'hard' | 'good' | 'easy'

export interface SrsState {
  ease: number
  /** days; 0 = never reviewed */
  interval: number
  due: number
  reps: number
  lapses: number
}

export const MIN_EASE = 1.3
export const INITIAL_EASE = 2.5
export const MASTERED_DAYS = 7
const DAY = 86_400_000
const TEN_MIN = 600_000

export function newSrsState(now: number): SrsState {
  return { ease: INITIAL_EASE, interval: 0, due: now, reps: 0, lapses: 0 }
}

export function review(s: SrsState, rating: Rating, now: number, inSession = true): SrsState {
  if (rating === 'again') {
    return {
      ease: Math.max(MIN_EASE, round2(s.ease - 0.2)),
      interval: 1,
      due: now + (inSession ? TEN_MIN : DAY),
      reps: s.reps + 1,
      lapses: s.lapses + 1,
    }
  }
  // A brand-new card starts from a 1-day base.
  const base = Math.max(1, s.interval)
  const factor = rating === 'hard' ? 1.2 : rating === 'good' ? s.ease : s.ease * 1.3
  const interval = s.interval === 0 && rating !== 'easy' ? 1 : round2(base * factor)
  return { ease: s.ease, interval, due: now + interval * DAY, reps: s.reps + 1, lapses: s.lapses }
}

export const isMastered = (s: Pick<SrsState, 'interval'>) => s.interval >= MASTERED_DAYS

const round2 = (x: number) => Math.round(x * 100) / 100
