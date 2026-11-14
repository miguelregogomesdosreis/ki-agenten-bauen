import { run, transaction } from '@/lib/db'
import { FILE_KINDS, UPLOAD_MAX_BYTES, UPLOAD_MAX_FILES, type FileKind } from '@/lib/domain'
import { HONEYPOT_FIELD, clientKeyFrom, looksAutomated, rateLimit, sameOrigin } from '@/lib/guard'
import { notify } from '@/lib/mail'
import { getSettings } from '@/lib/settings'
import { UploadError, deletePrivateFile, storePrivateImage } from '@/lib/storage'
import { fieldErrors, sellSchema } from '@/lib/validation'

// Verkaufsanfrage mit Bildern. Reihenfolge: Herkunft → Größe → Spam/Rate Limit →
// Validierung → Bilder prüfen und speichern → Datensatz anlegen. Erst danach „ok“.

const MAX_BODY = UPLOAD_MAX_FILES * UPLOAD_MAX_BYTES + 1024 * 1024

function fail(status: number, message: string, errors?: Record<string, string>) {
  return Response.json({ ok: false, message, errors }, { status })
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail(403, 'Die Anfrage wurde abgelehnt.')
  const length = Number(request.headers.get('content-length') ?? 0)
  if (!length || length > MAX_BODY) return fail(413, 'Die Übermittlung ist zu groß. Bitte weniger oder kleinere Bilder wählen.')

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return fail(400, 'Die Übermittlung war unvollständig. Bitte versuchen Sie es erneut.')
  }

  if (looksAutomated(form.get(HONEYPOT_FIELD), form.get('startedAt'))) {
    return fail(400, 'Ihre Angaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut.')
  }
  if (!rateLimit(`sell:${clientKeyFrom(request.headers)}`, 4, 30 * 60_000)) {
    return fail(429, 'Zu viele Einreichungen in kurzer Zeit. Bitte versuchen Sie es später noch einmal.')
  }

  const fields: Record<string, string> = {}
  for (const [k, v] of form.entries()) if (typeof v === 'string') fields[k] = v
  const parsed = sellSchema.safeParse(fields)
  if (!parsed.success) return fail(422, 'Bitte prüfen Sie die markierten Felder.', fieldErrors(parsed.error))
  const d = parsed.data
  if (d.saleType === 'ankauf' && getSettings().ankauf_enabled !== '1') {
    return fail(422, 'Bitte prüfen Sie die markierten Felder.', { saleType: 'Ein Ankaufsangebot ist derzeit nicht möglich.' })
  }

  const uploads: { kind: FileKind; file: File }[] = []
  for (const kind of Object.keys(FILE_KINDS) as FileKind[]) {
    for (const entry of form.getAll(`file_${kind}`)) {
      if (entry instanceof File && entry.size > 0) uploads.push({ kind, file: entry })
    }
  }
  if (uploads.length > UPLOAD_MAX_FILES) return fail(422, 'Bitte prüfen Sie die Bilder.', { files: `Bitte höchstens ${UPLOAD_MAX_FILES} Bilder.` })
  for (const kind of ['vorderseite', 'rueckseite', 'armband'] as const) {
    if (!uploads.some((u) => u.kind === kind)) {
      return fail(422, 'Bitte prüfen Sie die Bilder.', { files: `Es fehlt ein Bild: ${FILE_KINDS[kind]}.` })
    }
  }

  const stored: { kind: FileKind; storedName: string; size: number }[] = []
  try {
    for (const u of uploads) stored.push({ kind: u.kind, ...(await storePrivateImage(u.file)) })

    const id = transaction(() => {
      const { lastId } = run(
        `INSERT INTO sell_submissions (brand, model, reference, year, condition, has_box, has_papers, service_known, notes,
           sale_type, price_expectation_eur, name, email, phone, preferred_contact, privacy_ack_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
        d.brand, d.model, d.reference, d.year, d.condition, d.hasBox, d.hasPapers, d.serviceKnown, d.notes,
        d.saleType, d.priceExpectation, d.name, d.email, d.phone, d.preferredContact,
      )
      for (const s of stored) {
        run('INSERT INTO sell_files (submission_id, kind, stored_name, size_bytes) VALUES (?, ?, ?, ?)', lastId, s.kind, s.storedName, s.size)
      }
      return lastId
    })

    const mail = await notify({ template: 'neue_verkaufsanfrage', recipientRole: 'betreiber', subject: 'Neue Verkaufsanfrage', entity: 'sell', entityId: id })
    return Response.json({ ok: true, notified: mail.delivered })
  } catch (err) {
    // Nichts Halbes zurücklassen: bereits abgelegte Dateien wieder entfernen.
    await Promise.all(stored.map((s) => deletePrivateFile(s.storedName)))
    if (err instanceof UploadError) return fail(422, 'Bitte prüfen Sie die Bilder.', { files: err.message })
    console.error('[sell] Speichern fehlgeschlagen')
    return fail(500, 'Ihre Angaben konnten gerade nicht gespeichert werden. Bitte versuchen Sie es in einigen Minuten erneut.')
  }
}
