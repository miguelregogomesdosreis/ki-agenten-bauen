// Legt einen Administrator an oder setzt dessen Passwort neu.
// Aufruf: ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run admin:create
import './_env.mjs'
import { hashPassword, openDatabase, runMigrations } from '../db/core.mjs'

const email = (process.env.ADMIN_EMAIL || '').trim()
const password = process.env.ADMIN_PASSWORD || ''
if (!email || password.length < 12) {
  console.error('Bitte ADMIN_EMAIL und ADMIN_PASSWORD (mindestens 12 Zeichen) setzen.')
  process.exit(1)
}
const db = openDatabase()
runMigrations(db)
const existing = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(email)
if (existing) {
  db.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?').run(hashPassword(password), existing.id)
  db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(existing.id)
  console.log('Passwort aktualisiert, bestehende Sitzungen beendet.')
} else {
  db.prepare("INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, 'Administrator', ?, 'admin')").run(email, hashPassword(password))
  console.log('Administrator angelegt.')
}
