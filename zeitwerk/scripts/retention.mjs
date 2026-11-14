// Aufbewahrung: löscht abgeschlossene Anfragen nach RETENTION_DAYS (Standard 180 Tage),
// einschließlich Notizen und privater Uploads. Für einen täglichen Cron-Job gedacht.
// Mit --dry-run wird nur gezählt.
import './_env.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { openDatabase, runMigrations } from '../db/core.mjs'

const days = Math.max(1, Number(process.env.RETENTION_DAYS) || 180)
const dryRun = process.argv.includes('--dry-run')
const db = openDatabase()
runMigrations(db)
const cutoff = `-${days} days`
const privateDir = path.resolve(process.cwd(), process.env.STORAGE_DIR || './storage', 'private')

const targets = [
  { table: 'inquiries', entity: 'inquiry' },
  { table: 'sell_submissions', entity: 'sell' },
  { table: 'search_requests', entity: 'search' },
]
let total = 0
for (const t of targets) {
  const rows = db.prepare(`SELECT id FROM ${t.table} WHERE closed_at IS NOT NULL AND closed_at < datetime('now', ?)`).all(cutoff)
  total += rows.length
  if (dryRun) continue
  for (const { id } of rows) {
    if (t.table === 'sell_submissions') {
      for (const f of db.prepare('SELECT stored_name FROM sell_files WHERE submission_id = ?').all(id)) {
        if (/^[a-f0-9-]{36}\.jpg$/.test(f.stored_name)) fs.rmSync(path.join(privateDir, f.stored_name), { force: true })
      }
    }
    db.prepare('DELETE FROM notes WHERE entity = ? AND entity_id = ?').run(t.entity, id)
    db.prepare('DELETE FROM outbox WHERE entity = ? AND entity_id = ?').run(t.entity, id)
    db.prepare(`DELETE FROM ${t.table} WHERE id = ?`).run(id)
  }
}
if (!dryRun) {
  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run()
  db.prepare("DELETE FROM audit_events WHERE created_at < datetime('now', '-730 days')").run()
  db.prepare("INSERT INTO audit_events (action, detail) VALUES ('aufbewahrung_bereinigt', ?)").run(`${total} Vorgänge`)
}
console.log(`${dryRun ? 'Würde löschen' : 'Gelöscht'}: ${total} abgeschlossene Vorgänge älter als ${days} Tage.`)
