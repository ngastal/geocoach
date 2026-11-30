import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'

export interface Settings {
  googleKey: string
  sessionMinutes: 60 | 120
  theme: 'auto' | 'clair' | 'sombre'
  /** Compteur local des chargements Street View : { 'AAAA-MM': n } */
  svLoads: Record<string, number>
}

export const DEFAULT_SETTINGS: Settings = {
  googleKey: '',
  sessionMinutes: 60,
  theme: 'auto',
  svLoads: {},
}

/** Clés jamais exportées (la clé Google reste sur cet appareil). */
export const PRIVATE_KEYS: (keyof Settings)[] = ['googleKey']

export async function getSettings(): Promise<Settings> {
  const rows = await db.settings.toArray()
  const s: Record<string, unknown> = { ...DEFAULT_SETTINGS }
  for (const r of rows) s[r.key] = r.value
  return s as unknown as Settings
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void> {
  await db.settings.put({ key, value })
}

export function useSettings(): Settings | undefined {
  return useLiveQuery(getSettings, [])
}
