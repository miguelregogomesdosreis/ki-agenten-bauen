'use client'

import { useActionState, useEffect } from 'react'
import { submitContact, submitInquiry, submitSearchRequest, type FormState } from '@/app/actions'
import { track } from '@/lib/analytics'
import { BOX_PAPERS_PREFS, CONDITIONS } from '@/lib/domain'
import { ChoiceGroup, ErrorSummary, Field, Guards, PrivacyCheck, SelectField, SubmitButton, SuccessPanel } from './FormBits'

const IDLE: FormState = { status: 'idle' }
const CONTACT_WAYS: [string, string][] = [['email', 'E-Mail'], ['telefon', 'Telefon']]

export function InquiryForm({ watchId, watchLabel, brand, reference, demo, responseNote }: {
  watchId: number; watchLabel: string; brand: string; reference: string; demo: boolean; responseNote: string
}) {
  const [state, action] = useActionState(submitInquiry, IDLE)
  useEffect(() => {
    if (state.status === 'ok') track('submit_watch_inquiry', { watch_id: watchId, brand, reference })
  }, [state.status, watchId, brand, reference])

  if (state.status === 'ok') {
    return (
      <SuccessPanel title="Ihre Anfrage ist bei uns gespeichert." demo={demo}>
        <p>Vielen Dank für Ihr Interesse an der {watchLabel}. {responseNote}</p>
      </SuccessPanel>
    )
  }
  const v = state.values ?? {}
  const e = state.errors ?? {}
  return (
    <form action={action} className="form" noValidate>
      <ErrorSummary message={state.status === 'error' ? state.message : undefined} />
      <input type="hidden" name="watchId" value={watchId} />
      <Guards />
      <div className="form-grid">
        <Field name="name" label="Name" autoComplete="name" defaultValue={v.name} error={e.name} maxLength={120} />
        <Field name="email" label="E-Mail" type="email" autoComplete="email" inputMode="email" defaultValue={v.email} error={e.email} />
        <Field name="phone" label="Telefon" type="tel" autoComplete="tel" inputMode="tel" optional defaultValue={v.phone} error={e.phone} />
        <ChoiceGroup name="preferredContact" legend="Bevorzugter Kontaktweg" options={CONTACT_WAYS} defaultValue={v.preferredContact ?? 'email'} error={e.preferredContact} />
        <Field name="message" label="Ihre Nachricht" textarea full optional rows={4} defaultValue={v.message} error={e.message} hint="Zum Beispiel Fragen zum Zustand, zu weiteren Fotos oder zu einer Besichtigung." maxLength={2000} />
        <PrivacyCheck error={e.privacy} defaultChecked={v.privacy === 'on'} />
      </div>
      <div className="btn-row">
        <SubmitButton>Unverbindlich anfragen</SubmitButton>
      </div>
      <p className="small muted">Die Anfrage ist unverbindlich und kein Kaufangebot.</p>
    </form>
  )
}

export function ContactForm({ demo, responseNote }: { demo: boolean; responseNote: string }) {
  const [state, action] = useActionState(submitContact, IDLE)
  if (state.status === 'ok') {
    return (
      <SuccessPanel title="Ihre Nachricht ist bei uns gespeichert." demo={demo}>
        <p>Vielen Dank. {responseNote}</p>
      </SuccessPanel>
    )
  }
  const v = state.values ?? {}
  const e = state.errors ?? {}
  return (
    <form action={action} className="form" noValidate>
      <ErrorSummary message={state.status === 'error' ? state.message : undefined} />
      <Guards />
      <div className="form-grid">
        <Field name="name" label="Name" autoComplete="name" defaultValue={v.name} error={e.name} maxLength={120} />
        <Field name="email" label="E-Mail" type="email" autoComplete="email" inputMode="email" defaultValue={v.email} error={e.email} />
        <Field name="phone" label="Telefon" type="tel" autoComplete="tel" inputMode="tel" optional defaultValue={v.phone} error={e.phone} />
        <ChoiceGroup name="preferredContact" legend="Bevorzugter Kontaktweg" options={CONTACT_WAYS} defaultValue={v.preferredContact ?? 'email'} error={e.preferredContact} />
        <Field name="message" label="Ihr Anliegen" textarea full defaultValue={v.message} error={e.message} maxLength={3000} />
        <PrivacyCheck error={e.privacy} defaultChecked={v.privacy === 'on'} />
      </div>
      <div className="btn-row">
        <SubmitButton>Nachricht senden</SubmitButton>
      </div>
    </form>
  )
}

export function SearchRequestForm({ demo, responseNote }: { demo: boolean; responseNote: string }) {
  const [state, action] = useActionState(submitSearchRequest, IDLE)
  useEffect(() => {
    if (state.status === 'ok') track('submit_search_request', {})
  }, [state.status])

  if (state.status === 'ok') {
    return (
      <SuccessPanel title="Ihr Suchauftrag ist gespeichert." demo={demo}>
        <p>Wir halten Ausschau. Sobald eine passende Uhr zu uns kommt, schreiben wir Ihnen. {responseNote}</p>
        <p className="small muted">Der Suchauftrag ist unverbindlich. Sie können ihn jederzeit per Nachricht an uns beenden.</p>
      </SuccessPanel>
    )
  }
  const v = state.values ?? {}
  const e = state.errors ?? {}
  const conditions: [string, string][] = [['egal', 'Keine Präferenz'], ...(Object.entries(CONDITIONS) as [string, string][])]
  return (
    <form action={action} className="form" noValidate>
      <ErrorSummary message={state.status === 'error' ? state.message : undefined} />
      <Guards />
      <div className="form-grid">
        <Field name="brand" label="Marke" defaultValue={v.brand} error={e.brand} placeholder="z. B. Omega" maxLength={80} />
        <Field name="model" label="Modell oder Referenz" optional defaultValue={v.model} error={e.model} placeholder="z. B. Speedmaster Professional" maxLength={120} />
        <Field name="budget" label="Budget in Euro" optional inputMode="numeric" defaultValue={v.budget} error={e.budget} placeholder="z. B. 5000" hint="Eine ungefähre Obergrenze genügt." />
        <SelectField name="conditionPref" label="Gewünschter Zustand" options={conditions} defaultValue={v.conditionPref ?? 'egal'} error={e.conditionPref} />
        <ChoiceGroup name="boxPapersPref" legend="Box und Papiere" options={Object.entries(BOX_PAPERS_PREFS) as [string, string][]} defaultValue={v.boxPapersPref ?? 'egal'} error={e.boxPapersPref} />
        <Field name="email" label="E-Mail" type="email" autoComplete="email" inputMode="email" full defaultValue={v.email} error={e.email} />
        <Field name="notes" label="Bemerkungen" textarea full optional rows={4} defaultValue={v.notes} error={e.notes} hint="Zum Beispiel Zifferblattfarbe, Baujahr-Zeitraum oder Ausführungen, die nicht infrage kommen." maxLength={2000} />
        <PrivacyCheck error={e.privacy} defaultChecked={v.privacy === 'on'} />
      </div>
      <div className="btn-row">
        <SubmitButton>Suchauftrag speichern</SubmitButton>
      </div>
    </form>
  )
}
