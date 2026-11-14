'use server'

import { get, run } from '@/lib/db'
import { HONEYPOT_FIELD, clientKey, looksAutomated, rateLimit } from '@/lib/guard'
import { notify } from '@/lib/mail'
import { contactSchema, fieldErrors, inquirySchema, searchRequestSchema, type FieldErrors } from '@/lib/validation'

// Öffentliche Formulare (Kaufanfrage, Suchauftrag, Kontakt).
// Server Actions prüfen den Origin-Header selbst; zusätzlich greifen Rate Limit und Spam-Schutz.

export type FormState = {
  status: 'idle' | 'ok' | 'error'
  message?: string
  errors?: FieldErrors
  values?: Record<string, string>
  /** true, wenn tatsächlich eine Benachrichtigung zugestellt wurde (im Demo-Modus nie). */
  notified?: boolean
}

const SAVE_FAILED = 'Ihre Angaben konnten gerade nicht gespeichert werden. Bitte versuchen Sie es in einigen Minuten erneut.'
const TOO_MANY = 'Zu viele Anfragen in kurzer Zeit. Bitte versuchen Sie es später noch einmal.'
const CHECK_INPUT = 'Bitte prüfen Sie die markierten Felder.'

function values(form: FormData): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of form.entries()) if (typeof v === 'string' && k !== HONEYPOT_FIELD) out[k] = v
  return out
}

async function guard(form: FormData, bucket: string): Promise<FormState | null> {
  if (looksAutomated(form.get(HONEYPOT_FIELD), form.get('startedAt'))) {
    // Bots erhalten dieselbe Meldung wie bei einem technischen Fehler; gespeichert wird nichts.
    return { status: 'error', message: SAVE_FAILED, values: values(form) }
  }
  if (!rateLimit(`${bucket}:${await clientKey()}`, 5, 10 * 60_000)) {
    return { status: 'error', message: TOO_MANY, values: values(form) }
  }
  return null
}

export async function submitInquiry(_prev: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'inquiry')
  if (blocked) return blocked
  const parsed = inquirySchema.safeParse(values(form))
  if (!parsed.success) return { status: 'error', message: CHECK_INPUT, errors: fieldErrors(parsed.error), values: values(form) }

  const watchId = Number(form.get('watchId'))
  const watch = get<{ id: number; brand: string; model: string; reference: string }>(
    "SELECT id, brand, model, reference FROM watches WHERE id = ? AND status IN ('verfuegbar', 'reserviert')",
    Number.isInteger(watchId) ? watchId : -1,
  )
  if (!watch) return { status: 'error', message: 'Diese Uhr ist nicht mehr verfügbar.', values: values(form) }

  const d = parsed.data
  try {
    const { lastId } = run(
      `INSERT INTO inquiries (kind, watch_id, watch_label, name, email, phone, preferred_contact, message)
       VALUES ('uhr', ?, ?, ?, ?, ?, ?, ?)`,
      watch.id,
      `${watch.brand} ${watch.model} ${watch.reference}`.trim(),
      d.name, d.email, d.phone, d.preferredContact, d.message,
    )
    const mail = await notify({ template: 'neue_kaufanfrage', recipientRole: 'betreiber', subject: 'Neue Anfrage zu einer Uhr', entity: 'inquiry', entityId: lastId })
    return { status: 'ok', notified: mail.delivered }
  } catch {
    console.error('[inquiry] Speichern fehlgeschlagen')
    return { status: 'error', message: SAVE_FAILED, values: values(form) }
  }
}

export async function submitContact(_prev: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'contact')
  if (blocked) return blocked
  const parsed = contactSchema.safeParse(values(form))
  if (!parsed.success) return { status: 'error', message: CHECK_INPUT, errors: fieldErrors(parsed.error), values: values(form) }
  const d = parsed.data
  try {
    const { lastId } = run(
      "INSERT INTO inquiries (kind, name, email, phone, preferred_contact, message) VALUES ('kontakt', ?, ?, ?, ?, ?)",
      d.name, d.email, d.phone, d.preferredContact, d.message,
    )
    const mail = await notify({ template: 'neue_kontaktanfrage', recipientRole: 'betreiber', subject: 'Neue Kontaktanfrage', entity: 'inquiry', entityId: lastId })
    return { status: 'ok', notified: mail.delivered }
  } catch {
    console.error('[contact] Speichern fehlgeschlagen')
    return { status: 'error', message: SAVE_FAILED, values: values(form) }
  }
}

export async function submitSearchRequest(_prev: FormState, form: FormData): Promise<FormState> {
  const blocked = await guard(form, 'search')
  if (blocked) return blocked
  const parsed = searchRequestSchema.safeParse(values(form))
  if (!parsed.success) return { status: 'error', message: CHECK_INPUT, errors: fieldErrors(parsed.error), values: values(form) }
  const d = parsed.data
  try {
    const { lastId } = run(
      `INSERT INTO search_requests (brand, model, budget_eur, condition_pref, box_papers_pref, email, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      d.brand, d.model, d.budget, d.conditionPref, d.boxPapersPref, d.email, d.notes,
    )
    const mail = await notify({ template: 'neuer_suchauftrag', recipientRole: 'betreiber', subject: 'Neuer Suchauftrag', entity: 'search', entityId: lastId })
    return { status: 'ok', notified: mail.delivered }
  } catch {
    console.error('[search] Speichern fehlgeschlagen')
    return { status: 'error', message: SAVE_FAILED, values: values(form) }
  }
}
