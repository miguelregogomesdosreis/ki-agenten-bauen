'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

type FieldProps = {
  name: string
  label: string
  type?: string
  optional?: boolean
  hint?: string
  error?: string
  defaultValue?: string
  autoComplete?: string
  inputMode?: 'text' | 'numeric' | 'tel' | 'email'
  textarea?: boolean
  rows?: number
  full?: boolean
  placeholder?: string
  maxLength?: number
}

export function Field({ name, label, type = 'text', optional, hint, error, textarea, full, rows = 5, ...rest }: FieldProps) {
  const id = `f-${name}`
  const describedBy = [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    name,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
    required: !optional,
    ...rest,
  }
  return (
    <div className={full ? 'field field--full' : 'field'}>
      <label htmlFor={id}>
        {label} {optional && <span className="opt">(optional)</span>}
      </label>
      {textarea ? <textarea className="textarea" rows={rows} {...common} /> : <input className="input" type={type} {...common} />}
      {hint && <span className="field__hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field__error" id={`${id}-err`}>{error}</span>}
    </div>
  )
}

export function SelectField({
  name, label, options, defaultValue, error, hint,
}: { name: string; label: string; options: [string, string][]; defaultValue?: string; error?: string; hint?: string }) {
  const id = `f-${name}`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select className="select" id={id} name={name} defaultValue={defaultValue} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}>
        {options.map(([value, text]) => (
          <option key={value} value={value}>{text}</option>
        ))}
      </select>
      {hint && <span className="field__hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="field__error" id={`${id}-err`}>{error}</span>}
    </div>
  )
}

export function ChoiceGroup({
  name, legend, options, defaultValue, error, optional,
}: { name: string; legend: string; options: [string, string][]; defaultValue?: string; error?: string; optional?: boolean }) {
  return (
    <fieldset className="fieldset field--full" aria-describedby={error ? `f-${name}-err` : undefined}>
      <legend>
        {legend} {optional && <span className="opt">(optional)</span>}
      </legend>
      <div className="choice-row">
        {options.map(([value, text]) => (
          <label className="choice" key={value}>
            <input type="radio" name={name} value={value} defaultChecked={defaultValue === value} />
            <span>{text}</span>
          </label>
        ))}
      </div>
      {error && <span className="field__error" id={`f-${name}-err`}>{error}</span>}
    </fieldset>
  )
}

/** Honeypot und Zeitstempel für den Spam-Schutz. */
export function Guards() {
  const [startedAt, setStartedAt] = useState('')
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Zeitstempel darf erst im Browser entstehen
    setStartedAt(String(Date.now()))
  }, [])
  return (
    <>
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-website">Bitte dieses Feld leer lassen</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} readOnly />
    </>
  )
}

export function PrivacyCheck({ error, defaultChecked }: { error?: string; defaultChecked?: boolean }) {
  return (
    <div className="field field--full">
      <label className="check" htmlFor="f-privacy">
        <input id="f-privacy" type="checkbox" name="privacy" defaultChecked={defaultChecked} required aria-invalid={error ? true : undefined} aria-describedby={error ? 'f-privacy-err' : undefined} />
        <span>
          Ich habe den <Link href="/datenschutz" target="_blank">Datenschutzhinweis</Link> gelesen. Meine Angaben werden zur Bearbeitung dieser Anfrage verwendet.
        </span>
      </label>
      {error && <span className="field__error" id="f-privacy-err">{error}</span>}
    </div>
  )
}

export function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="btn btn--primary" aria-disabled={pending} disabled={pending}>
      {pending ? 'Wird gespeichert …' : children}
    </button>
  )
}

export function ErrorSummary({ message }: { message?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (message) ref.current?.focus()
  }, [message])
  if (!message) return null
  return (
    <div className="notice notice--error" role="alert" tabIndex={-1} ref={ref}>
      <strong>{message}</strong>
    </div>
  )
}

export function SuccessPanel({ title, children, demo }: { title: string; children: ReactNode; demo: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return (
    <div className="success" role="status" tabIndex={-1} ref={ref}>
      <span className="success__mark" aria-hidden="true">✓</span>
      <h2 className="h3">{title}</h2>
      {children}
      {demo && (
        <p className="notice notice--demo small">
          <strong>Demo-Modus</strong>
          Ihre Angaben wurden gespeichert und sind im Adminbereich sichtbar. Eine E-Mail wurde nicht verschickt, weil noch kein Versand angebunden ist.
        </p>
      )}
    </div>
  )
}
