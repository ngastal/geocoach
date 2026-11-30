import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from './db'
import { BackupError, exportAll, importAll, parseBackup, resetAll } from './backup'
import { setSetting } from './settings'

beforeEach(async () => {
  await resetAll(false)
})

describe('JSON export / import', () => {
  it('exports all data but never the Google key', async () => {
    await setSetting('googleKey', 'SECRET-KEY')
    await setSetting('sessionMinutes', 120)
    await db.reports.add({ createdAt: 1, source: 'Sheet France', text: 'test', done: false })
    await db.games.add({ token: 'abc', importedAt: 1, playedAt: 1, mapName: 'A Community World', mode: 'standard', totalScore: 12000, roundCount: 5 })

    const backup = await exportAll()
    const json = JSON.stringify(backup)
    expect(json).not.toContain('SECRET-KEY')
    expect(backup.tables.reports).toHaveLength(1)
    expect(backup.tables.games).toHaveLength(1)
    expect(backup.tables.settings).toEqual([{ key: 'sessionMinutes', value: 120 }])
  })

  it('re-imports a backup and keeps this device’s Google key', async () => {
    await db.games.add({ token: 'abc', importedAt: 1, playedAt: 1, mapName: 'm', mode: 's', totalScore: 1, roundCount: 5 })
    const backup = parseBackup(JSON.stringify(await exportAll()))

    await resetAll(false)
    await setSetting('googleKey', 'MY-KEY')
    await db.reports.add({ createdAt: 2, source: 'x', text: 'to be replaced', done: false })

    const counts = await importAll(backup)
    expect(counts.games).toBe(1)
    expect(await db.reports.count()).toBe(0)
    expect((await db.settings.get('googleKey'))?.value).toBe('MY-KEY')
  })

  it('rejects a file that is not a backup', () => {
    expect(() => parseBackup('not json')).toThrow(BackupError)
    expect(() => parseBackup('{"rounds":[]}')).toThrow(BackupError)
  })
})
