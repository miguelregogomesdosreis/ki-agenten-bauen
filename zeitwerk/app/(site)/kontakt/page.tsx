import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { ContactForm } from '@/components/PublicForms'
import { isDemoMode } from '@/lib/db'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Kontakt',
  description: 'Fragen zu einer Uhr, zum Verkauf in Kommission oder zu einem Suchauftrag? Schreiben Sie uns. Wir antworten persönlich.',
  alternates: { canonical: '/kontakt' },
}

export default function ContactPage() {
  const s = getSettings()
  const missing = (label: string) => <span className="placeholder">Angabe fehlt: {label}</span>
  return (
    <>
      <Breadcrumbs items={[{ label: 'Kontakt' }]} />
      <div className="container split" style={{ paddingBlock: 'clamp(40px, 6vw, 88px) clamp(64px, 8vw, 112px)' }}>
        <div className="stack">
          <p className="eyebrow">Kontakt</p>
          <h1 className="h1">Schreiben Sie uns</h1>
          <p className="lead">Ob Kauf, Verkauf oder eine Frage zu einer Referenz: Sie erreichen einen Menschen, kein Ticketsystem.</p>
          <dl className="deflist" style={{ marginTop: 16 }}>
            <div><dt>E-Mail</dt><dd>{s.contact_email ? <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a> : missing('E-Mail-Adresse')}</dd></div>
            <div><dt>Telefon</dt><dd>{s.contact_phone ? <a href={`tel:${s.contact_phone.replace(/[^+\d]/g, '')}`}>{s.contact_phone}</a> : missing('Telefonnummer')}</dd></div>
            <div><dt>Anschrift</dt><dd style={{ whiteSpace: 'pre-line' }}>{s.company_address || missing('Geschäftsanschrift')}</dd></div>
          </dl>
        </div>
        <div className="form-panel">
          <ContactForm demo={isDemoMode()} responseNote={s.response_note} />
        </div>
      </div>
    </>
  )
}
