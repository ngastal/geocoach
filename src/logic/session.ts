// Today's session (SPEC §7). V1 has no Street View: the Street View routine is replaced
// by the script sprint, and the Funnel by Elimination (until V2).

export type BlockKind = 'due' | 'new' | 'sprint' | 'elimination' | 'game' | 'review'

export interface Block {
  kind: BlockKind
  minutes: number
  title: string
  hint: string
}

const TITLES: Record<BlockKind, { title: string; hint: string }> = {
  due: { title: 'Due cards', hint: 'Spaced repetition: everything due today.' },
  new: { title: 'New content', hint: 'Short reading of your current module, then its new cards.' },
  sprint: { title: 'Script sprint', hint: 'Street View routine arrives in V2; until then, scripts.' },
  elimination: { title: 'Elimination', hint: 'Weighted on your weak countries. The Funnel replaces it in V2.' },
  game: { title: 'GeoGuessr game + import', hint: 'Play the assigned game, then paste it here.' },
  review: { title: 'Wrap-up', hint: 'Today in 3 numbers + 3 priorities for tomorrow.' },
}

const PLANS: Record<60 | 120, [BlockKind, number][]> = {
  60: [
    ['due', 10],
    ['new', 10],
    ['sprint', 10],
    ['elimination', 20],
    ['game', 10],
  ],
  120: [
    ['due', 15],
    ['new', 15],
    ['sprint', 15],
    ['elimination', 35],
    ['game', 35],
    ['review', 5],
  ],
}

export function sessionPlan(minutes: 60 | 120): Block[] {
  return PLANS[minutes].map(([kind, m]) => ({ kind, minutes: m, ...TITLES[kind] }))
}

/** Assigned GeoGuessr game per level (SPEC §7). */
export function assignedGame(level: number, currentGroup?: string): string {
  if (level <= 1) return 'Country Streak on A Community World'
  if (level === 2) return `A LearnableMeta map for your current group${currentGroup ? ` (${currentGroup})` : ''}`
  return 'Regional maps of your weak big countries'
}
