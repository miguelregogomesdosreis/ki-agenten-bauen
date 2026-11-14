import { z } from 'zod'
import { BOX_PAPERS_PREFS, CONDITIONS, SALE_TYPES, TRISTATE } from './domain'

// Serverseitige Validierung aller öffentlichen Formulare.
// Die Schemas sind die einzige Quelle der Wahrheit; der Client prüft nur vorab.

const text = (max: number) => z.string().trim().max(max, `Bitte höchstens ${max} Zeichen.`)
const required = (label: string, max = 120) => text(max).min(1, `Bitte ${label} angeben.`)
const email = z.string().trim().toLowerCase().max(200).pipe(z.email('Bitte eine gültige E-Mail-Adresse angeben.'))
const phone = text(40).regex(/^[0-9+()\/\s.-]*$/, 'Bitte nur Ziffern und übliche Trennzeichen verwenden.')
const keys = <T extends Record<string, string>>(obj: T) => Object.keys(obj) as [keyof T & string, ...(keyof T & string)[]]

const optionalInt = (min: number, max: number, message: string) =>
  z.preprocess(
    (v) => {
      if (v === '' || v == null) return null
      const n = Number(String(v).replace(/[.\s€]/g, '').replace(',', '.'))
      return Number.isFinite(n) ? Math.round(n) : NaN
    },
    z.number({ message }).int().min(min, message).max(max, message).nullable(),
  )

const contactWay = z.enum(['email', 'telefon'])

const withPhoneRule = <T extends { phone: string; preferredContact: 'email' | 'telefon' }>(v: T, ctx: z.RefinementCtx) => {
  if (v.preferredContact === 'telefon' && !v.phone) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Für einen Rückruf benötigen wir Ihre Telefonnummer.' })
  }
}

const privacy = z.literal('on', { message: 'Bitte bestätigen Sie, dass Sie den Datenschutzhinweis gelesen haben.' })

export const inquirySchema = z
  .object({
    name: required('Ihren Namen'),
    email,
    phone,
    preferredContact: contactWay,
    message: text(2000),
    privacy,
  })
  .superRefine(withPhoneRule)

export const contactSchema = z
  .object({
    name: required('Ihren Namen'),
    email,
    phone,
    preferredContact: contactWay,
    message: text(3000).min(10, 'Bitte schildern Sie Ihr Anliegen in ein, zwei Sätzen.'),
    privacy,
  })
  .superRefine(withPhoneRule)

export const searchRequestSchema = z.object({
  brand: required('die gewünschte Marke', 80),
  model: text(120),
  budget: optionalInt(100, 10_000_000, 'Bitte ein Budget in Euro angeben, zum Beispiel 5000.'),
  conditionPref: z.enum(['egal', ...keys(CONDITIONS)]),
  boxPapersPref: z.enum(keys(BOX_PAPERS_PREFS)),
  email,
  notes: text(2000),
  privacy,
})

const currentYear = new Date().getFullYear()

export const sellSchema = z
  .object({
    brand: required('die Marke', 80),
    model: required('das Modell'),
    reference: text(60),
    year: optionalInt(1850, currentYear, `Bitte ein Jahr zwischen 1850 und ${currentYear} angeben.`),
    condition: z.enum(keys(CONDITIONS), { message: 'Bitte den Zustand auswählen.' }),
    hasBox: z.enum(keys(TRISTATE), { message: 'Bitte auswählen.' }),
    hasPapers: z.enum(keys(TRISTATE), { message: 'Bitte auswählen.' }),
    serviceKnown: z.enum(keys(TRISTATE), { message: 'Bitte auswählen.' }),
    notes: text(3000),
    saleType: z.enum(keys(SALE_TYPES), { message: 'Bitte auswählen.' }),
    priceExpectation: optionalInt(100, 10_000_000, 'Bitte einen Betrag in Euro angeben, zum Beispiel 4500.'),
    name: required('Ihren Namen'),
    email,
    phone,
    preferredContact: contactWay,
    privacy,
  })
  .superRefine(withPhoneRule)

export type SellInput = z.infer<typeof sellSchema>

export type FieldErrors = Record<string, string>

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_')
    if (!out[key]) out[key] = issue.message
  }
  return out
}

/** Felder je Schritt des Verkaufsformulars – für die Fehlerzuordnung im Client. */
export const SELL_STEP_FIELDS = [
  ['brand', 'model', 'reference', 'year'],
  ['condition', 'hasBox', 'hasPapers', 'serviceKnown', 'notes'],
  ['files'],
  ['saleType', 'priceExpectation'],
  ['name', 'email', 'phone', 'preferredContact', 'privacy'],
] as const
