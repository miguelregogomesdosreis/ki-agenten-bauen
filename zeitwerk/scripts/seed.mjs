import './_env.mjs'
import { openDatabase, runMigrations } from '../db/core.mjs'
import { ensureDefaultSettings, seedDemo } from '../db/seed.mjs'

const db = openDatabase()
runMigrations(db)
ensureDefaultSettings(db)
console.log(seedDemo(db) ? 'Beispieldaten angelegt (als Beispielangebote markiert).' : 'Beispieldaten waren bereits vorhanden.')
