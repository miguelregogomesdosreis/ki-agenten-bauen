import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Impressum',
  alternates: { canonical: '/impressum' },
  robots: { index: false, follow: true },
}

export default function ImprintPage() {
  const s = getSettings()
  const value = (v: string, label: string) => (v ? <span style={{ whiteSpace: 'pre-line' }}>{v}</span> : <span className="placeholder">Angabe fehlt: {label}</span>)
  return (
    <>
      <Breadcrumbs items={[{ label: 'Impressum' }]} />
      <div className="container narrow page-head">
        <h1 className="h1">Impressum</h1>
        <p className="notice notice--draft">
          <strong>Entwurf — nicht rechtlich geprüft</strong>
          Diese Seite ist eine Vorlage. Fehlende Pflichtangaben sind markiert und werden im Adminbereich unter „Einstellungen“ gepflegt. Vor dem Livebetrieb ist eine rechtliche Prüfung erforderlich.
        </p>
      </div>
      <div className="container narrow" style={{ paddingBottom: 'clamp(64px, 8vw, 112px)' }}>
        <dl className="spec-table">
          <div><dt>Anbieter</dt><dd>{value(s.company_name, 'Name und Rechtsform des Unternehmens')}</dd></div>
          <div><dt>Anschrift</dt><dd>{value(s.company_address, 'ladungsfähige Anschrift')}</dd></div>
          <div><dt>Vertreten durch</dt><dd>{value(s.company_representative, 'vertretungsberechtigte Person')}</dd></div>
          <div><dt>E-Mail</dt><dd>{value(s.contact_email, 'E-Mail-Adresse')}</dd></div>
          <div><dt>Telefon</dt><dd>{value(s.contact_phone, 'Telefonnummer')}</dd></div>
          <div><dt>Register</dt><dd>{value(s.company_register, 'Registergericht und Registernummer, falls eingetragen')}</dd></div>
          <div><dt>USt-IdNr.</dt><dd>{value(s.company_vat_id, 'Umsatzsteuer-Identifikationsnummer, falls vorhanden')}</dd></div>
        </dl>
        <div className="prose" style={{ marginTop: 40, fontFamily: 'var(--font-sans)', fontSize: '1rem' }}>
          <h2>Noch zu klären</h2>
          <ul>
            <li>Verantwortliche Person für redaktionelle Inhalte</li>
            <li>Hinweise zur Verbraucherstreitbeilegung</li>
            <li>Markenrechtliche Prüfung des Arbeitsnamens „{s.brand_name}“</li>
          </ul>
          <h2>Markenhinweis</h2>
          <p>Alle genannten Marken- und Modellnamen sind Eigentum ihrer jeweiligen Inhaber. Sie dienen allein der Beschreibung der angebotenen Uhren. Es besteht keine geschäftliche Verbindung zu den Herstellern.</p>
        </div>
      </div>
    </>
  )
}
