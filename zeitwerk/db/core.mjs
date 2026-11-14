// Gemeinsamer Datenbankkern für die Next.js-App und die CLI-Skripte.
// Reines JavaScript, damit `node scripts/*.mjs` ohne Build-Schritt läuft.
import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

export function resolveDbPath() {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.DATABASE_PATH || './data/zeitwerk.db')
}

export function openDatabase(file = resolveDbPath()) {
  fs.mkdirSync(/* turbopackIgnore: true */ path.dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;')
  return db
}

/** Wendet alle noch nicht eingespielten SQL-Dateien aus db/migrations in Namensreihenfolge an. */
export function runMigrations(db, dir = path.resolve(/* turbopackIgnore: true */ process.cwd(), 'db/migrations')) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))",
  )
  const applied = new Set(db.prepare('SELECT name FROM _migrations').all().map((r) => r.name))
  const files = fs.readdirSync(/* turbopackIgnore: true */ dir).filter((f) => f.endsWith('.sql')).sort()
  const done = []
  for (const file of files) {
    if (applied.has(file)) continue
    const sql = fs.readFileSync(/* turbopackIgnore: true */ path.join(dir, file), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(file)
      db.exec('COMMIT')
      done.push(file)
    } catch (err) {
      db.exec('ROLLBACK')
      throw new Error(`Migration ${file} fehlgeschlagen: ${err.message}`)
    }
  }
  return done
}

export function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`
}

export function verifyPassword(password, stored) {
  const [scheme, saltB64, hashB64] = String(stored).split('$')
  if (scheme !== 'scrypt' || !saltB64 || !hashB64) return false
  const expected = Buffer.from(hashB64, 'base64url')
  const actual = scryptSync(password, Buffer.from(saltB64, 'base64url'), expected.length)
  return timingSafeEqual(actual, expected)
}

/** Legt den ersten Administrator aus Umgebungsvariablen an – nur wenn noch keiner existiert. */
export function ensureAdminFromEnv(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM admin_users').get().n
  if (count > 0) return 'vorhanden'
  const email = (process.env.ADMIN_EMAIL || '').trim()
  const password = process.env.ADMIN_PASSWORD || ''
  if (!email || !password) return 'nicht_konfiguriert'
  if (password.length < 12) return 'passwort_zu_kurz'
  db.prepare('INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)').run(
    email,
    'Administrator',
    hashPassword(password),
    'admin',
  )
  return 'angelegt'
}
