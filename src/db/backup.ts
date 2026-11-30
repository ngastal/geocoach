// Export / import complet en JSON (sauvegarde + envoi au coach).
import { db, TABLE_NAMES, type TableName } from './db'
import { PRIVATE_KEYS } from './settings'

export const BACKUP_APP = 'geocoach'
export const BACKUP_FORMAT = 1

export interface BackupFile {
  app: typeof BACKUP_APP
  format: number
  exportedAt: string
  note: string
  tables: Record<TableName, unknown[]>
}

export async function exportAll(): Promise<BackupFile> {
  const tables = {} as Record<TableName, unknown[]>
  await db.transaction('r', TABLE_NAMES.map((t) => db.table(t)), async () => {
    for (const t of TABLE_NAMES) tables[t] = await db.table(t).toArray()
  })
  tables.settings = (tables.settings as { key: string }[]).filter(
    (r) => !PRIVATE_KEYS.includes(r.key as (typeof PRIVATE_KEYS)[number]),
  )
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    exportedAt: new Date().toISOString(),
    note: 'Sauvegarde GeoCoach. La clé Google Maps n’est jamais incluse.',
    tables,
  }
}

export class BackupError extends Error {}

export function parseBackup(text: string): BackupFile {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new BackupError('Ce fichier n’est pas du JSON valide.')
  }
  const b = data as Partial<BackupFile>
  if (!b || b.app !== BACKUP_APP || typeof b.tables !== 'object' || b.tables === null)
    throw new BackupError('Ce fichier n’est pas une sauvegarde GeoCoach.')
  if ((b.format ?? 0) > BACKUP_FORMAT)
    throw new BackupError('Sauvegarde faite avec une version plus récente de GeoCoach.')
  for (const t of Object.keys(b.tables))
    if (!Array.isArray((b.tables as Record<string, unknown>)[t]))
      throw new BackupError(`Table « ${t} » illisible.`)
  return b as BackupFile
}

/** Remplace toutes les données par celles de la sauvegarde (la clé Google actuelle est conservée). */
export async function importAll(backup: BackupFile): Promise<Record<string, number>> {
  const counts: Record<string, number> = {}
  await db.transaction('rw', TABLE_NAMES.map((t) => db.table(t)), async () => {
    const keep = await db.settings.bulkGet(PRIVATE_KEYS as string[])
    for (const t of TABLE_NAMES) {
      const rows = (backup.tables[t] ?? []) as object[]
      await db.table(t).clear()
      const clean =
        t === 'settings'
          ? rows.filter((r) => !PRIVATE_KEYS.includes((r as { key: string }).key as (typeof PRIVATE_KEYS)[number]))
          : rows
      await db.table(t).bulkPut(clean)
      counts[t] = clean.length
    }
    for (const k of keep) if (k) await db.settings.put(k)
  })
  return counts
}

/** Efface tout ; garde la clé Google si demandé. */
export async function resetAll(keepGoogleKey: boolean): Promise<void> {
  await db.transaction('rw', TABLE_NAMES.map((t) => db.table(t)), async () => {
    const keep = keepGoogleKey ? await db.settings.get('googleKey') : undefined
    for (const t of TABLE_NAMES) await db.table(t).clear()
    if (keep) await db.settings.put(keep)
  })
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
