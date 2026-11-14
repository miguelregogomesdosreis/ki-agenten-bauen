'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { checkCredentials, createSession, destroySession, getAdmin, requireAdmin, requireFullAdmin } from '@/lib/auth'
import { all, get, run, transaction } from '@/lib/db'
import { CONDITIONS, INQUIRY_STATUSES, MATERIALS, MOVEMENTS, SEARCH_STATUSES, SELL_STATUSES, WATCH_STATUSES, slugify } from '@/lib/domain'
import { audit, clientKey, rateLimit } from '@/lib/guard'
import { SETTING_KEYS, saveSettings, type Settings } from '@/lib/settings'
import { UploadError, deleteMedia, deletePrivateFile, storeMediaImage } from '@/lib/storage'

// Jede Action prüft die Sitzung selbst. Die Prüfung im Layout allein würde nicht genügen,
// weil Server Actions unabhängig von der Seite aufgerufen werden können.

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim()
const keys = <T extends Record<string, string>>(obj: T) => Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]]
function back(path: string, kind: 'ok' | 'fehler', message: string): never {
  redirect(`${path}${path.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(message)}`)
}

// ---------- Anmeldung ----------

export async function login(form: FormData) {
  const email = str(form, 'email').toLowerCase()
  const password = String(form.get('password') ?? '')
  const key = await clientKey()
  const allowed = rateLimit(`login:${key}`, 5, 15 * 60_000) && rateLimit(`login-mail:${email}`, 8, 15 * 60_000)
  if (!allowed) back('/admin/login', 'fehler', 'Zu viele Anmeldeversuche. Bitte warten Sie 15 Minuten.')
  const user = email && password ? checkCredentials(email, password) : null
  if (!user) {
    audit(null, 'anmeldung_fehlgeschlagen')
    back('/admin/login', 'fehler', 'E-Mail-Adresse oder Passwort sind nicht korrekt.')
    return
  }
  await createSession(user.id)
  audit(user.id, 'anmeldung')
  redirect('/admin')
}

export async function logout() {
  const admin = await getAdmin()
  await destroySession()
  if (admin) audit(admin.id, 'abmeldung')
  redirect('/admin/login')
}

// ---------- Uhren ----------

const optionalNumber = (min: number, max: number) =>
  z.preprocess((v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.'))), z.number().min(min).max(max).nullable())

const watchSchema = z.object({
  brand: z.string().min(1).max(80),
  model: z.string().min(1).max(120),
  reference: z.string().max(60),
  year: optionalNumber(1800, 2100),
  condition: z.enum(keys(CONDITIONS)),
  condition_notes: z.string().max(3000),
  price_eur: optionalNumber(0, 50_000_000),
  diameter_mm: optionalNumber(10, 70),
  case_size_label: z.string().max(40),
  movement: z.enum(keys(MOVEMENTS)),
  caliber: z.string().max(80),
  case_material: z.enum(keys(MATERIALS)),
  dial: z.string().max(120),
  bracelet: z.string().max(120),
  delivery_scope: z.string().max(1000),
  service_history: z.string().max(2000),
  description: z.string().max(4000),
  seller_statements: z.string().max(2000),
  auth_checked_at: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/),
  auth_checked_by: z.string().max(120),
  auth_check_scope: z.string().max(1000),
  serial_number: z.string().max(60),
  internal_notes: z.string().max(4000),
})

function uniqueSlug(base: string, ignoreId?: number): string {
  const root = slugify(base) || 'uhr'
  for (let i = 1; i < 200; i++) {
    const candidate = i === 1 ? root : `${root}-${i}`
    const hit = get<{ id: number }>('SELECT id FROM watches WHERE slug = ?', candidate)
    if (!hit || hit.id === ignoreId) return candidate
  }
  return `${root}-${Date.now()}`
}

export async function saveWatch(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id')) || null
  const path = id ? `/admin/uhren/${id}` : '/admin/uhren/neu'
  const raw: Record<string, string> = {}
  for (const key of Object.keys(watchSchema.shape)) raw[key] = str(form, key)
  const parsed = watchSchema.safeParse(raw)
  if (!parsed.success) {
    back(path, 'fehler', `Bitte Eingaben prüfen: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}`)
    return
  }
  const d = parsed.data
  // Eine Echtheitsprüfung gilt nur als dokumentiert, wenn Datum, Prüfer und Umfang vorliegen.
  const authParts = [d.auth_checked_at, d.auth_checked_by, d.auth_check_scope].filter(Boolean).length
  if (authParts > 0 && authParts < 3) {
    back(path, 'fehler', 'Echtheitsprüfung unvollständig: Datum, Prüfer und Umfang sind gemeinsam anzugeben oder alle leer zu lassen.')
  }
  const priceOnRequest = form.get('price_on_request') === 'on' || d.price_eur == null ? 1 : 0
  const values = [
    d.brand, d.model, d.reference, d.year, d.condition, d.condition_notes, d.price_eur, priceOnRequest, d.diameter_mm,
    d.case_size_label, d.movement, d.caliber, d.case_material, d.dial, d.bracelet, form.get('has_box') === 'on' ? 1 : 0,
    form.get('has_papers') === 'on' ? 1 : 0, d.delivery_scope, d.service_history, d.description, d.seller_statements,
    d.auth_checked_at || null, d.auth_checked_by, d.auth_check_scope, d.serial_number, d.internal_notes,
    form.get('is_featured') === 'on' ? 1 : 0, form.get('is_demo') === 'on' ? 1 : 0,
  ]
  const columns = [
    'brand', 'model', 'reference', 'year', 'condition', 'condition_notes', 'price_eur', 'price_on_request', 'diameter_mm',
    'case_size_label', 'movement', 'caliber', 'case_material', 'dial', 'bracelet', 'has_box', 'has_papers', 'delivery_scope',
    'service_history', 'description', 'seller_statements', 'auth_checked_at', 'auth_checked_by', 'auth_check_scope',
    'serial_number', 'internal_notes', 'is_featured', 'is_demo',
  ]
  let savedId: number
  if (id) {
    run(`UPDATE watches SET ${columns.map((c) => `${c} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`, ...values, id)
    savedId = id
    audit(admin.id, 'uhr_bearbeitet', 'watch', id)
  } else {
    const slug = uniqueSlug(`${d.brand} ${d.model} ${d.reference}`)
    savedId = run(
      `INSERT INTO watches (${columns.join(', ')}, slug, status) VALUES (${columns.map(() => '?').join(', ')}, ?, 'entwurf')`,
      ...values,
      slug,
    ).lastId
    audit(admin.id, 'uhr_angelegt', 'watch', savedId)
  }
  revalidatePath('/', 'layout')
  back(`/admin/uhren/${savedId}`, 'ok', id ? 'Gespeichert.' : 'Uhr als Entwurf angelegt.')
}

export async function setWatchStatus(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id'))
  const status = str(form, 'status')
  if (!(status in WATCH_STATUSES)) back(`/admin/uhren/${id}`, 'fehler', 'Unbekannter Status.')
  const watch = get<{ id: number; price_eur: number | null; price_on_request: number; description: string }>(
    'SELECT id, price_eur, price_on_request, description FROM watches WHERE id = ?',
    id,
  )
  if (!watch) back('/admin/uhren', 'fehler', 'Uhr nicht gefunden.')
  run(
    `UPDATE watches SET status = ?, published_at = CASE WHEN ? IN ('verfuegbar', 'reserviert', 'verkauft') THEN COALESCE(published_at, datetime('now')) ELSE published_at END,
     updated_at = datetime('now') WHERE id = ?`,
    status,
    status,
    id,
  )
  audit(admin.id, 'uhr_status', 'watch', id, status)
  revalidatePath('/', 'layout')
  back(`/admin/uhren/${id}`, 'ok', `Status: ${WATCH_STATUSES[status as keyof typeof WATCH_STATUSES]}.`)
}

export async function deleteWatch(form: FormData) {
  const admin = await requireFullAdmin()
  const id = Number(form.get('id'))
  const images = all<{ file_base: string }>('SELECT file_base FROM watch_images WHERE watch_id = ?', id)
  run('DELETE FROM watches WHERE id = ?', id)
  await Promise.all(images.map((i) => deleteMedia(i.file_base)))
  audit(admin.id, 'uhr_geloescht', 'watch', id)
  revalidatePath('/', 'layout')
  back('/admin/uhren', 'ok', 'Uhr gelöscht.')
}

export async function addWatchImages(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id'))
  const path = `/admin/uhren/${id}`
  if (!get('SELECT id FROM watches WHERE id = ?', id)) back('/admin/uhren', 'fehler', 'Uhr nicht gefunden.')
  const files = form.getAll('images').filter((f): f is File => f instanceof File && f.size > 0).slice(0, 12)
  if (files.length === 0) back(path, 'fehler', 'Bitte mindestens ein Bild auswählen.')
  const alt = str(form, 'alt').slice(0, 200)
  let sort = Number(get<{ n: number }>('SELECT COALESCE(MAX(sort), 0) AS n FROM watch_images WHERE watch_id = ?', id)?.n ?? 0)
  let added = 0
  try {
    for (const file of files) {
      const stored = await storeMediaImage(file)
      run('INSERT INTO watch_images (watch_id, file_base, alt, width, height, sort) VALUES (?, ?, ?, ?, ?, ?)', id, stored.fileBase, alt, stored.width, stored.height, ++sort)
      added++
    }
  } catch (err) {
    const message = err instanceof UploadError ? err.message : 'Das Bild konnte nicht gespeichert werden.'
    back(path, 'fehler', `${added} Bild(er) gespeichert. Abbruch: ${message}`)
  }
  run("UPDATE watches SET updated_at = datetime('now') WHERE id = ?", id)
  audit(admin.id, 'uhr_bilder_hinzugefuegt', 'watch', id, String(added))
  revalidatePath('/', 'layout')
  back(path, 'ok', `${added} Bild(er) hinzugefügt.`)
}

export async function updateWatchImage(form: FormData) {
  const admin = await requireAdmin()
  const imageId = Number(form.get('imageId'))
  const image = get<{ id: number; watch_id: number; file_base: string }>('SELECT id, watch_id, file_base FROM watch_images WHERE id = ?', imageId)
  if (!image) back('/admin/uhren', 'fehler', 'Bild nicht gefunden.')
  const img = image!
  const intent = str(form, 'intent')
  if (intent === 'loeschen') {
    run('DELETE FROM watch_images WHERE id = ?', img.id)
    await deleteMedia(img.file_base)
    audit(admin.id, 'uhr_bild_geloescht', 'watch', img.watch_id)
  } else if (intent === 'titelbild') {
    const min = Number(get<{ n: number }>('SELECT COALESCE(MIN(sort), 0) AS n FROM watch_images WHERE watch_id = ?', img.watch_id)?.n ?? 0)
    run('UPDATE watch_images SET sort = ? WHERE id = ?', min - 1, img.id)
  } else {
    run('UPDATE watch_images SET alt = ? WHERE id = ?', str(form, 'alt').slice(0, 200), img.id)
  }
  revalidatePath('/', 'layout')
  back(`/admin/uhren/${img.watch_id}`, 'ok', 'Bilder aktualisiert.')
}

// ---------- Anfragen ----------

const REQUEST_TYPES = {
  kauf: { table: 'inquiries', entity: 'inquiry', statuses: INQUIRY_STATUSES, closed: ['abgeschlossen'] },
  verkauf: { table: 'sell_submissions', entity: 'sell', statuses: SELL_STATUSES, closed: ['abgeschlossen', 'abgelehnt'] },
  suche: { table: 'search_requests', entity: 'search', statuses: SEARCH_STATUSES, closed: ['abgeschlossen'] },
} as const
type RequestType = keyof typeof REQUEST_TYPES

function requestType(form: FormData): { typ: RequestType; id: number; path: string } {
  const typ = str(form, 'typ') as RequestType
  const id = Number(form.get('id'))
  if (!(typ in REQUEST_TYPES) || !Number.isInteger(id)) redirect('/admin/anfragen')
  return { typ, id, path: `/admin/anfragen/${typ}/${id}` }
}

export async function setRequestStatus(form: FormData) {
  const admin = await requireFullAdmin()
  const { typ, id, path } = requestType(form)
  const cfg = REQUEST_TYPES[typ]
  const status = str(form, 'status')
  if (!(status in cfg.statuses)) back(path, 'fehler', 'Unbekannter Status.')
  const closed = (cfg.closed as readonly string[]).includes(status)
  run(
    `UPDATE ${cfg.table} SET status = ?, closed_at = ${closed ? "COALESCE(closed_at, datetime('now'))" : 'NULL'}, updated_at = datetime('now') WHERE id = ?`,
    status,
    id,
  )
  audit(admin.id, 'anfrage_status', cfg.entity, id, status)
  back(path, 'ok', 'Status gespeichert.')
}

export async function addNote(form: FormData) {
  const admin = await requireFullAdmin()
  const { typ, id, path } = requestType(form)
  const body = str(form, 'body').slice(0, 4000)
  if (!body) back(path, 'fehler', 'Die Notiz ist leer.')
  run('INSERT INTO notes (entity, entity_id, admin_id, body) VALUES (?, ?, ?, ?)', REQUEST_TYPES[typ].entity, id, admin.id, body)
  audit(admin.id, 'notiz_hinzugefuegt', REQUEST_TYPES[typ].entity, id)
  back(path, 'ok', 'Notiz gespeichert.')
}

/** Löscht eine Anfrage endgültig – samt Notizen und, bei Verkaufsanfragen, aller hochgeladenen Bilder. */
export async function deleteRequest(form: FormData) {
  const admin = await requireFullAdmin()
  const { typ, id } = requestType(form)
  const cfg = REQUEST_TYPES[typ]
  const files = typ === 'verkauf' ? all<{ stored_name: string }>('SELECT stored_name FROM sell_files WHERE submission_id = ?', id) : []
  transaction(() => {
    run('DELETE FROM notes WHERE entity = ? AND entity_id = ?', cfg.entity, id)
    run('DELETE FROM outbox WHERE entity = ? AND entity_id = ?', cfg.entity, id)
    run(`DELETE FROM ${cfg.table} WHERE id = ?`, id)
  })
  await Promise.all(files.map((f) => deletePrivateFile(f.stored_name)))
  audit(admin.id, 'anfrage_geloescht', cfg.entity, id)
  back(`/admin/anfragen?typ=${typ}`, 'ok', 'Anfrage und zugehörige Daten gelöscht.')
}

// ---------- Magazin ----------

const lines = (value: string) => value.split('\n').map((l) => l.trim()).filter(Boolean)

export async function saveArticle(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id')) || null
  const path = id ? `/admin/magazin/${id}` : '/admin/magazin/neu'
  const title = str(form, 'title').slice(0, 200)
  if (!title) back(path, 'fehler', 'Bitte einen Titel angeben.')
  const status = str(form, 'status') === 'veroeffentlicht' ? 'veroeffentlicht' : 'entwurf'
  const sources = lines(str(form, 'sources')).map((l) => {
    const [label, url] = l.split('|').map((p) => p.trim())
    return url && /^https?:\/\//.test(url) ? { label, url } : { label }
  })
  let slug = slugify(str(form, 'slug') || title) || 'beitrag'
  const clash = get<{ id: number }>('SELECT id FROM articles WHERE slug = ?', slug)
  if (clash && clash.id !== id) slug = `${slug}-${Date.now().toString(36)}`
  const values = [
    slug, title, str(form, 'excerpt').slice(0, 400), str(form, 'body').slice(0, 60_000), JSON.stringify(lines(str(form, 'key_points')).slice(0, 8)),
    JSON.stringify(sources.slice(0, 30)), str(form, 'related_brands').slice(0, 300), Number(form.get('author_id')) || null,
    Number(form.get('category_id')) || null, status, form.get('needs_review') === 'on' ? 1 : 0,
  ]
  let savedId: number
  if (id) {
    run(
      `UPDATE articles SET slug = ?, title = ?, excerpt = ?, body = ?, key_points = ?, sources = ?, related_brands = ?, author_id = ?, category_id = ?,
       status = ?, needs_review = ?, published_at = CASE WHEN ? = 'veroeffentlicht' THEN COALESCE(published_at, datetime('now')) ELSE published_at END,
       updated_at = datetime('now') WHERE id = ?`,
      ...values, status, id,
    )
    savedId = id
  } else {
    savedId = run(
      `INSERT INTO articles (slug, title, excerpt, body, key_points, sources, related_brands, author_id, category_id, status, needs_review, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'veroeffentlicht' THEN datetime('now') ELSE NULL END)`,
      ...values, status,
    ).lastId
  }
  audit(admin.id, id ? 'artikel_bearbeitet' : 'artikel_angelegt', 'article', savedId, status)
  revalidatePath('/', 'layout')
  back(`/admin/magazin/${savedId}`, 'ok', 'Beitrag gespeichert.')
}

export async function deleteArticle(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id'))
  run('DELETE FROM articles WHERE id = ?', id)
  audit(admin.id, 'artikel_geloescht', 'article', id)
  revalidatePath('/', 'layout')
  back('/admin/magazin', 'ok', 'Beitrag gelöscht.')
}

export async function saveAuthor(form: FormData) {
  const admin = await requireAdmin()
  const id = Number(form.get('id')) || null
  const name = str(form, 'name').slice(0, 120)
  if (!name) back('/admin/magazin', 'fehler', 'Bitte einen Namen angeben.')
  const values = [name, str(form, 'role').slice(0, 120), str(form, 'bio').slice(0, 1500), form.get('is_placeholder') === 'on' ? 1 : 0]
  if (id) run('UPDATE authors SET name = ?, role = ?, bio = ?, is_placeholder = ? WHERE id = ?', ...values, id)
  else run('INSERT INTO authors (name, role, bio, is_placeholder, slug) VALUES (?, ?, ?, ?, ?)', ...values, `${slugify(name)}-${Date.now().toString(36)}`)
  audit(admin.id, 'autor_gespeichert', 'author', id ?? '')
  revalidatePath('/', 'layout')
  back('/admin/magazin', 'ok', 'Autor gespeichert.')
}

// ---------- Einstellungen ----------

export async function saveSettingsAction(form: FormData) {
  const admin = await requireFullAdmin()
  const values: Partial<Settings> = {}
  for (const key of SETTING_KEYS) {
    if (key === 'ankauf_enabled') values[key] = form.get(key) === 'on' ? '1' : '0'
    else values[key] = str(form, key).slice(0, 1000)
  }
  if (!values.brand_name) back('/admin/einstellungen', 'fehler', 'Der Markenname darf nicht leer sein.')
  if (values.contact_email && !z.email().safeParse(values.contact_email).success) back('/admin/einstellungen', 'fehler', 'Die E-Mail-Adresse ist ungültig.')
  saveSettings(values)
  audit(admin.id, 'einstellungen_gespeichert', 'settings')
  revalidatePath('/', 'layout')
  back('/admin/einstellungen', 'ok', 'Einstellungen gespeichert.')
}
