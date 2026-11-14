'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { track } from '@/lib/analytics'
import {
  CONDITIONS, CONDITION_HINTS, FILE_KINDS, SALE_TYPES, TRISTATE, UPLOAD_ACCEPT, UPLOAD_MAX_BYTES, UPLOAD_MAX_FILES,
  type FileKind,
} from '@/lib/domain'
import { SuccessPanel } from './FormBits'

const STORAGE_KEY = 'zw_verkauf_entwurf'
const STEPS = ['Uhr', 'Zustand', 'Bilder', 'Verkaufswunsch', 'Kontakt'] as const
const STEP_FIELDS: string[][] = [
  ['brand', 'model', 'reference', 'year'],
  ['condition', 'hasBox', 'hasPapers', 'serviceKnown', 'notes'],
  ['files'],
  ['saleType', 'priceExpectation'],
  ['name', 'email', 'phone', 'preferredContact', 'privacy'],
]
const REQUIRED_KINDS: FileKind[] = ['vorderseite', 'rueckseite', 'armband']

const EMPTY = {
  brand: '', model: '', reference: '', year: '', yearUnknown: false,
  condition: '', hasBox: '', hasPapers: '', serviceKnown: '', notes: '',
  saleType: '', priceExpectation: '',
  name: '', email: '', phone: '', preferredContact: 'email', privacy: false,
}
type Values = typeof EMPTY
type Errors = Record<string, string>
type Files = Record<FileKind, File[]>

const NO_FILES: Files = { vorderseite: [], rueckseite: [], armband: [], zubehoer: [] }

function validateStep(step: number, v: Values, files: Files): Errors {
  const e: Errors = {}
  const year = new Date().getFullYear()
  if (step === 0) {
    if (!v.brand.trim()) e.brand = 'Bitte die Marke angeben.'
    if (!v.model.trim()) e.model = 'Bitte das Modell angeben.'
    if (!v.yearUnknown) {
      if (!v.year.trim()) e.year = 'Bitte das Baujahr angeben oder „unbekannt“ wählen.'
      else if (!/^\d{4}$/.test(v.year.trim()) || +v.year < 1850 || +v.year > year) e.year = `Bitte ein Jahr zwischen 1850 und ${year} angeben.`
    }
  }
  if (step === 1) {
    if (!v.condition) e.condition = 'Bitte den Zustand auswählen.'
    if (!v.hasBox) e.hasBox = 'Bitte auswählen.'
    if (!v.hasPapers) e.hasPapers = 'Bitte auswählen.'
    if (!v.serviceKnown) e.serviceKnown = 'Bitte auswählen.'
  }
  if (step === 2) {
    const missing = REQUIRED_KINDS.filter((k) => files[k].length === 0)
    if (missing.length) e.files = `Es fehlt noch: ${missing.map((k) => FILE_KINDS[k]).join(', ')}.`
  }
  if (step === 3) {
    if (!v.saleType) e.saleType = 'Bitte auswählen.'
    if (v.priceExpectation.trim() && !/^[\d.\s]+$/.test(v.priceExpectation.trim())) e.priceExpectation = 'Bitte einen Betrag in Euro angeben, zum Beispiel 4500.'
  }
  if (step === 4) {
    if (!v.name.trim()) e.name = 'Bitte Ihren Namen angeben.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Bitte eine gültige E-Mail-Adresse angeben.'
    if (v.preferredContact === 'telefon' && !v.phone.trim()) e.phone = 'Für einen Rückruf benötigen wir Ihre Telefonnummer.'
    if (!v.privacy) e.privacy = 'Bitte bestätigen Sie, dass Sie den Datenschutzhinweis gelesen haben.'
  }
  return e
}

export function SellWizard({ ankaufEnabled, demo, responseNote }: { ankaufEnabled: boolean; demo: boolean; responseNote: string }) {
  const [step, setStep] = useState(0)
  const [values, setValues] = useState<Values>(EMPTY)
  const [files, setFiles] = useState<Files>(NO_FILES)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [failure, setFailure] = useState('')
  const [restored, setRestored] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const alert = useRef<HTMLDivElement>(null)
  const startedAt = useRef(0)
  const started = useRef(false)
  const honeypot = useRef<HTMLInputElement>(null)

  // Entwurf der Sitzung wiederherstellen (ohne Bilder – Dateien lassen sich nicht zwischenspeichern)
  useEffect(() => {
    startedAt.current = Date.now()
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as { values?: Partial<Values>; step?: number }
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage ist erst im Browser lesbar
        setValues({ ...EMPTY, ...saved.values, privacy: false })
        setStep(Math.min(Math.max(saved.step ?? 0, 0), 2))
      }
    } catch {
      // kein Entwurf vorhanden oder Speicher gesperrt
    }
    setRestored(true)
  }, [])

  useEffect(() => {
    if (!restored || status === 'done') return
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ values, step }))
    } catch {
      // Speicher gesperrt: Formular funktioniert weiter, nur ohne Zwischenspeicherung
    }
  }, [values, step, restored, status])

  const previews = useMemo(() => {
    const map = new Map<File, string>()
    for (const list of Object.values(files)) for (const f of list) map.set(f, URL.createObjectURL(f))
    return map
  }, [files])
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews])

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    if (!started.current) {
      started.current = true
      track('start_sell_submission', {})
    }
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => {
      if (!e[key]) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  }

  const goTo = (next: number) => {
    setStep(next)
    setFailure('')
    requestAnimationFrame(() => heading.current?.focus())
  }

  const next = () => {
    const found = validateStep(step, values, files)
    setErrors(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => alert.current?.focus())
      return
    }
    goTo(step + 1)
  }

  const pickFiles = (kind: FileKind, list: FileList | null) => {
    const chosen = Array.from(list ?? [])
    const problems: string[] = []
    const ok = chosen.filter((f) => {
      if (!UPLOAD_ACCEPT.split(',').includes(f.type)) return problems.push(`„${f.name}“ ist kein JPEG-, PNG- oder WebP-Bild.`), false
      if (f.size > UPLOAD_MAX_BYTES) return problems.push(`„${f.name}“ ist größer als 8 MB.`), false
      return true
    })
    setFiles((current) => {
      const merged = { ...current, [kind]: kind === 'zubehoer' ? [...current.zubehoer, ...ok] : ok.slice(0, 1) }
      const total = Object.values(merged).reduce((n, l) => n + l.length, 0)
      if (total > UPLOAD_MAX_FILES) {
        problems.push(`Bitte höchstens ${UPLOAD_MAX_FILES} Bilder.`)
        return current
      }
      return merged
    })
    setErrors((e) => ({ ...e, files: problems.join(' ') }))
    if (!started.current) {
      started.current = true
      track('start_sell_submission', {})
    }
  }

  const submit = async () => {
    const found = validateStep(4, values, files)
    setErrors(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => alert.current?.focus())
      return
    }
    setStatus('sending')
    setFailure('')
    const body = new FormData()
    for (const key of ['brand', 'model', 'reference', 'condition', 'hasBox', 'hasPapers', 'serviceKnown', 'notes', 'saleType', 'priceExpectation', 'name', 'email', 'phone', 'preferredContact'] as const) {
      body.set(key, values[key])
    }
    body.set('year', values.yearUnknown ? '' : values.year)
    body.set('privacy', values.privacy ? 'on' : '')
    body.set('website', honeypot.current?.value ?? '')
    body.set('startedAt', String(startedAt.current))
    for (const kind of Object.keys(files) as FileKind[]) for (const f of files[kind]) body.append(`file_${kind}`, f)

    try {
      const res = await fetch('/api/verkaufen', { method: 'POST', body })
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string; errors?: Errors } | null
      if (res.ok && data?.ok) {
        // Erst jetzt, nach bestätigter Speicherung, gilt die Anfrage als übermittelt.
        try { window.sessionStorage.removeItem(STORAGE_KEY) } catch { /* ohne Belang */ }
        track('complete_sell_submission', { sale_type: values.saleType, file_count: Object.values(files).reduce((n, l) => n + l.length, 0) })
        setStatus('done')
        return
      }
      setStatus('idle')
      const serverErrors = data?.errors ?? {}
      setErrors(serverErrors)
      setFailure(data?.message ?? 'Ihre Angaben konnten nicht gespeichert werden. Bitte versuchen Sie es erneut.')
      const target = STEP_FIELDS.findIndex((fields) => fields.some((f) => serverErrors[f]))
      if (target >= 0 && target !== step) setStep(target)
    } catch {
      setStatus('idle')
      setFailure('Die Verbindung wurde unterbrochen. Ihre Angaben sind noch hier – bitte versuchen Sie es erneut.')
    }
    requestAnimationFrame(() => alert.current?.focus())
  }

  if (status === 'done') {
    return (
      <div className="form-panel">
        <SuccessPanel title="Ihre Angaben sind bei uns gespeichert." demo={demo}>
          <p>
            Vielen Dank. Wir sehen uns Ihre {values.brand} {values.model} in Ruhe an. {responseNote}
          </p>
          <p className="muted small">
            Das ist noch keine Bewertung und keine Zusage. Eine Einschätzung erhalten Sie von uns persönlich, nachdem wir Ihre Angaben und Bilder gesichtet haben.
          </p>
          <Link href="/kommission" className="text-link">So geht es weiter</Link>
        </SuccessPanel>
      </div>
    )
  }

  const errorList = Object.values(errors).filter(Boolean)
  const err = (key: string) => errors[key] && <span className="field__error" id={`s-${key}-err`}>{errors[key]}</span>
  const aria = (key: string) => ({ 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? `s-${key}-err` : undefined })

  const text = (key: 'brand' | 'model' | 'reference' | 'name' | 'email' | 'phone' | 'priceExpectation' | 'year', label: string, opts: { optional?: boolean; type?: string; autoComplete?: string; inputMode?: 'numeric' | 'tel' | 'email'; placeholder?: string; hint?: string; disabled?: boolean } = {}) => (
    <div className="field">
      <label htmlFor={`s-${key}`}>{label} {opts.optional && <span className="opt">(optional)</span>}</label>
      <input
        className="input" id={`s-${key}`} type={opts.type ?? 'text'} value={values[key]} disabled={opts.disabled}
        onChange={(e) => set(key, e.target.value)} autoComplete={opts.autoComplete} inputMode={opts.inputMode} placeholder={opts.placeholder} {...aria(key)}
      />
      {opts.hint && <span className="field__hint">{opts.hint}</span>}
      {err(key)}
    </div>
  )

  const choices = (key: 'hasBox' | 'hasPapers' | 'serviceKnown' | 'preferredContact', legend: string, options: [string, string][]) => (
    <fieldset className="fieldset" aria-describedby={errors[key] ? `s-${key}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="choice-row">
        {options.map(([value, label]) => (
          <label className="choice" key={value}>
            <input type="radio" name={key} value={value} checked={values[key] === value} onChange={() => set(key, value)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
      {err(key)}
    </fieldset>
  )
  const tristate = Object.entries(TRISTATE) as [string, string][]
  const saleTypes = (Object.entries(SALE_TYPES) as [keyof typeof SALE_TYPES, string][]).filter(([k]) => k !== 'ankauf' || ankaufEnabled)
  const saleHints: Record<string, string> = {
    kommission: 'Wir verkaufen in Ihrem Auftrag. Die Uhr bleibt bis zum Verkauf Ihr Eigentum.',
    ankauf: 'Sie erhalten, sofern möglich, ein Angebot für den direkten Verkauf an uns.',
    unentschlossen: 'Wir besprechen mit Ihnen, welcher Weg zu Ihrer Uhr passt.',
  }

  return (
    <div className="wizard">
      <div className="wizard__progress">
        <p className="small muted" aria-live="polite">Schritt {step + 1} von {STEPS.length}</p>
        <ol className="wizard__steps">
          {STEPS.map((label, i) => (
            <li key={label} data-state={i < step ? 'done' : i === step ? 'current' : 'todo'} aria-current={i === step ? 'step' : undefined}>
              <span>{label}</span>
            </li>
          ))}
        </ol>
      </div>

      <form
        className="form-panel form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          if (step < STEPS.length - 1) next()
          else void submit()
        }}
      >
        <div className="hp" aria-hidden="true">
          <label htmlFor="s-website">Bitte dieses Feld leer lassen</label>
          <input id="s-website" ref={honeypot} type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {(failure || errorList.length > 0) && (
          <div className="notice notice--error" role="alert" tabIndex={-1} ref={alert}>
            <strong>{failure || 'Bitte prüfen Sie Ihre Angaben.'}</strong>
            {errorList.length > 0 && (
              <ul style={{ paddingLeft: '1.2em' }}>
                {errorList.map((m) => <li key={m}>{m}</li>)}
              </ul>
            )}
          </div>
        )}

        {step === 0 && (
          <>
            <h2 className="h2" tabIndex={-1} ref={heading}>Um welche Uhr geht es?</h2>
            <div className="form-grid">
              {text('brand', 'Marke', { placeholder: 'z. B. Omega' })}
              {text('model', 'Modell', { placeholder: 'z. B. Speedmaster Professional' })}
              {text('reference', 'Referenz', { optional: true, hint: 'Steht meist in den Papieren oder zwischen den Bandanstößen.' })}
              <div className="field">
                {text('year', 'Baujahr', { inputMode: 'numeric', placeholder: 'z. B. 2012', disabled: values.yearUnknown })}
                <label className="check">
                  <input type="checkbox" checked={values.yearUnknown} onChange={(e) => { set('yearUnknown', e.target.checked); if (e.target.checked) set('year', '') }} />
                  <span>Baujahr unbekannt</span>
                </label>
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="h2" tabIndex={-1} ref={heading}>Zustand und Unterlagen</h2>
            <fieldset className="fieldset" aria-describedby={errors.condition ? 's-condition-err' : undefined}>
              <legend>Wie würden Sie den Zustand beschreiben?</legend>
              <div className="form-grid">
                {(Object.keys(CONDITIONS) as (keyof typeof CONDITIONS)[]).map((c) => (
                  <label className="choice choice--block" key={c}>
                    <input type="radio" name="condition" value={c} checked={values.condition === c} onChange={() => set('condition', c)} />
                    <span>
                      <strong>{CONDITIONS[c]}</strong>
                      <small>{CONDITION_HINTS[c]}</small>
                    </span>
                  </label>
                ))}
              </div>
              {err('condition')}
            </fieldset>
            {choices('hasBox', 'Ist die Box vorhanden?', tristate)}
            {choices('hasPapers', 'Sind Papiere vorhanden?', tristate)}
            {choices('serviceKnown', 'Ist die Servicehistorie bekannt?', tristate)}
            <div className="field">
              <label htmlFor="s-notes">Besonderheiten <span className="opt">(optional)</span></label>
              <textarea className="textarea" id="s-notes" rows={4} maxLength={3000} value={values.notes} onChange={(e) => set('notes', e.target.value)} />
              <span className="field__hint">Zum Beispiel letzter Service, getauschte Teile, Gravuren oder bekannte Mängel.</span>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="h2" tabIndex={-1} ref={heading}>Bilder Ihrer Uhr</h2>
            <p className="muted">Drei Fotos genügen für den Anfang. Tageslicht und ein ruhiger Hintergrund helfen.</p>
            <div className="notice">
              <strong>Bitte schützen Sie Ihre Daten</strong>
              Decken Sie auf Fotos möglichst persönliche Angaben und die vollständige Seriennummer ab. Eine Ausweiskopie benötigen wir für diese Anfrage nicht.
            </div>
            <div className="upload-grid">
              {(Object.keys(FILE_KINDS) as FileKind[]).map((kind) => {
                const list = files[kind]
                return (
                  <div className="upload" key={kind} data-filled={list.length > 0}>
                    <div className="upload__head">
                      <label htmlFor={`s-file-${kind}`}>{FILE_KINDS[kind]}</label>
                      <span className="opt">{kind === 'zubehoer' ? 'optional' : 'erforderlich'}</span>
                    </div>
                    <input
                      id={`s-file-${kind}`} type="file" accept={UPLOAD_ACCEPT} multiple={kind === 'zubehoer'}
                      onChange={(e) => { pickFiles(kind, e.target.files); e.target.value = '' }}
                      aria-describedby={errors.files ? 's-files-err' : undefined}
                    />
                    {list.map((file, i) => (
                      <div className="upload__preview" key={`${file.name}-${i}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- lokale Vorschau */}
                        <img src={previews.get(file)} alt="" />
                        <span style={{ overflowWrap: 'anywhere' }}>{file.name}</span>
                        <button type="button" className="btn btn--small" onClick={() => setFiles((c) => ({ ...c, [kind]: c[kind].filter((_, j) => j !== i) }))} aria-label={`${file.name} entfernen`}>
                          Entfernen
                        </button>
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
            <p className="field__hint">JPEG, PNG oder WebP, je höchstens 8 MB, insgesamt höchstens {UPLOAD_MAX_FILES} Bilder. Aufnahmedaten wie der Standort werden beim Speichern entfernt.</p>
            <span className="sr-only" id="s-files-err">{errors.files}</span>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="h2" tabIndex={-1} ref={heading}>Wie möchten Sie verkaufen?</h2>
            <fieldset className="fieldset" aria-describedby={errors.saleType ? 's-saleType-err' : undefined}>
              <legend className="sr-only">Verkaufswunsch</legend>
              <div className="stack">
                {saleTypes.map(([value, label]) => (
                  <label className="choice choice--block" key={value}>
                    <input type="radio" name="saleType" value={value} checked={values.saleType === value} onChange={() => set('saleType', value)} />
                    <span>
                      <strong>{label}</strong>
                      <small>{saleHints[value]}</small>
                    </span>
                  </label>
                ))}
              </div>
              {err('saleType')}
            </fieldset>
            {!ankaufEnabled && <p className="field__hint">Ein direkter Ankauf ist derzeit nicht möglich. Wir vermitteln in Kommission.</p>}
            {text('priceExpectation', 'Ihre Preisvorstellung in Euro', { optional: true, inputMode: 'numeric', placeholder: 'z. B. 4500', hint: 'Unverbindlich. Sie hilft uns, Ihre Erwartung einzuordnen.' })}
          </>
        )}

        {step === 4 && (
          <>
            <h2 className="h2" tabIndex={-1} ref={heading}>Wie erreichen wir Sie?</h2>
            <dl className="review">
              <div><dt>Uhr</dt><dd>{values.brand} {values.model}{values.reference && `, Ref. ${values.reference}`}{values.yearUnknown ? ', Baujahr unbekannt' : `, ${values.year}`}</dd></div>
              <div><dt>Zustand</dt><dd>{CONDITIONS[values.condition as keyof typeof CONDITIONS] ?? '–'}</dd></div>
              <div><dt>Bilder</dt><dd>{Object.values(files).reduce((n, l) => n + l.length, 0)}</dd></div>
              <div><dt>Verkaufswunsch</dt><dd>{SALE_TYPES[values.saleType as keyof typeof SALE_TYPES] ?? '–'}</dd></div>
            </dl>
            <div className="form-grid">
              {text('name', 'Name', { autoComplete: 'name' })}
              {text('email', 'E-Mail', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
              {text('phone', 'Telefon', { optional: true, type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
              {choices('preferredContact', 'Bevorzugter Kontaktweg', [['email', 'E-Mail'], ['telefon', 'Telefon']])}
            </div>
            <div className="field">
              <label className="check" htmlFor="s-privacy">
                <input id="s-privacy" type="checkbox" checked={values.privacy} onChange={(e) => set('privacy', e.target.checked)} {...aria('privacy')} />
                <span>
                  Ich habe den <Link href="/datenschutz" target="_blank">Datenschutzhinweis</Link> gelesen. Meine Angaben und Bilder werden zur Bearbeitung dieser Anfrage verwendet.
                </span>
              </label>
              {err('privacy')}
            </div>
          </>
        )}

        <div className="wizard__nav">
          {step > 0 ? (
            <button type="button" className="btn" onClick={() => { setErrors({}); goTo(step - 1) }} disabled={status === 'sending'}>Zurück</button>
          ) : <span />}
          {step < STEPS.length - 1 ? (
            <button type="submit" className="btn btn--primary">Weiter</button>
          ) : (
            <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Wird übermittelt …' : 'Angaben übermitteln'}
            </button>
          )}
        </div>
      </form>
      <p className="small muted">Ihre Eingaben bleiben erhalten, solange dieses Browserfenster geöffnet ist. Bilder müssen nach einem Neuladen erneut gewählt werden.</p>
    </div>
  )
}
