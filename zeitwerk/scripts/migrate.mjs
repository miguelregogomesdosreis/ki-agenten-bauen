import './_env.mjs'
import { openDatabase, resolveDbPath, runMigrations } from '../db/core.mjs'
import { ensureDefaultSettings } from '../db/seed.mjs'

const db = openDatabase()
const applied = runMigrations(db)
ensureDefaultSettings(db)
console.log(`Datenbank: ${resolveDbPath()}`)
console.log(applied.length ? `Eingespielt: ${applied.join(', ')}` : 'Keine offenen Migrationen.')
