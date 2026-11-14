import type { DatabaseSync, SQLInputValue } from 'node:sqlite'
import { ensureAdminFromEnv, openDatabase, runMigrations } from '@/db/core.mjs'
import { ensureDefaultSettings, seedDemo } from '@/db/seed.mjs'

// Eine Verbindung pro Prozess; überlebt Hot Reloads im Entwicklungsmodus.
const globalRef = globalThis as unknown as { __zeitwerkDb?: DatabaseSync }

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === 'true'
}

export function getDb(): DatabaseSync {
  if (!globalRef.__zeitwerkDb) {
    const db = openDatabase() as DatabaseSync
    runMigrations(db)
    ensureDefaultSettings(db)
    if (isDemoMode()) seedDemo(db)
    ensureAdminFromEnv(db)
    globalRef.__zeitwerkDb = db
  }
  return globalRef.__zeitwerkDb
}

export type Row = Record<string, unknown>

export function all<T = Row>(sql: string, ...params: SQLInputValue[]): T[] {
  return getDb().prepare(sql).all(...params) as T[]
}

export function get<T = Row>(sql: string, ...params: SQLInputValue[]): T | undefined {
  return getDb().prepare(sql).get(...params) as T | undefined
}

export function run(sql: string, ...params: SQLInputValue[]): { changes: number; lastId: number } {
  const res = getDb().prepare(sql).run(...params)
  return { changes: Number(res.changes), lastId: Number(res.lastInsertRowid) }
}

export function transaction<T>(fn: () => T): T {
  const db = getDb()
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
