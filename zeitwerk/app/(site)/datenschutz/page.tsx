import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Datenschutz',
  alternates: { canonical: '/datenschutz' },
  robots: { index: false, follow: true },
}

export default function PrivacyPage() {
  const s = getSettings()
  const days = Number(process.env.RETENTION_DAYS) || 180
  return (
    <>
      <Breadcrumbs items={[{ label: 'Datenschutz' }]} />
      <div className="container narrow page-head">
        <h1 className="h1">Datenschutzhinweise</h1>
        <p className="notice notice--draft">
          <strong>Entwurf — nicht rechtlich geprüft</strong>
          Diese Seite beschreibt, was die Anwendung technisch tatsächlich tut. Sie ersetzt keine geprüfte Datenschutzerklärung. Rechtsgrundlagen, Auftragsverarbeiter und Betroffenenrechte müssen vor dem Livebetrieb ergänzt werden.
        </p>
      </div>
      <div className="container narrow prose" style={{ paddingBottom: 'clamp(64px, 8vw, 112px)', fontFamily: 'var(--font-sans)', fontSize: '1rem' }}>
        <h2>Verantwortlicher</h2>
        <p>
          {s.company_name || <span className="placeholder">Angabe fehlt: Unternehmen</span>},{' '}
          {s.company_address || <span className="placeholder">Angabe fehlt: Anschrift</span>},{' '}
          {s.contact_email || <span className="placeholder">Angabe fehlt: E-Mail-Adresse</span>}
        </p>

        <h2>Welche Daten diese Website verarbeitet</h2>
        <ul>
          <li><strong>Anfragen zu Uhren und Kontaktanfragen:</strong> Name, E-Mail-Adresse, optional Telefonnummer, bevorzugter Kontaktweg, Ihre Nachricht.</li>
          <li><strong>Verkaufsanfragen:</strong> Angaben zur Uhr, Ihre Kontaktdaten, optional Ihre Preisvorstellung sowie die hochgeladenen Bilder.</li>
          <li><strong>Suchaufträge:</strong> gewünschte Uhr, Budget, Präferenzen, E-Mail-Adresse, Bemerkungen.</li>
        </ul>
        <p>Diese Daten werden ausschließlich zur Bearbeitung Ihrer Anfrage verwendet und sind nur für berechtigte Mitarbeiter im geschützten Verwaltungsbereich einsehbar.</p>

        <h2>Hochgeladene Bilder</h2>
        <p>Bilder werden beim Speichern neu kodiert. Dabei werden eingebettete Aufnahmedaten wie Standort und Kameramodell entfernt. Die Dateien liegen in einem nicht öffentlichen Speicher und sind nicht über eine Internetadresse abrufbar.</p>

        <h2>Merkliste</h2>
        <p>Die Merkliste speichert die Kennungen gemerkter Uhren ausschließlich im lokalen Speicher Ihres Browsers. Sie wird nicht an uns übertragen und keinem Konto zugeordnet. Sie können sie jederzeit über die Merkliste oder durch Löschen der Websitedaten entfernen.</p>

        <h2>Formularentwurf beim Verkaufsformular</h2>
        <p>Damit Eingaben beim Blättern zwischen den Schritten nicht verloren gehen, werden sie bis zum Schließen des Browserfensters im Sitzungsspeicher Ihres Browsers gehalten. Bilder werden dort nicht gespeichert.</p>

        <h2>Cookies und Analyse</h2>
        <p>Für Besucher setzt diese Website keine Cookies. Es ist kein externer Analyse- oder Werbedienst eingebunden, und es werden keine Schriften oder Skripte von Drittanbietern geladen. Ein technisch notwendiges Sitzungs-Cookie gibt es nur für angemeldete Administratoren.</p>

        <h2>Schutz vor Missbrauch</h2>
        <p>Zum Schutz der Formulare wird die Zahl der Übermittlungen je Aufrufer begrenzt. Dafür wird ein gekürzter, nicht umkehrbarer Prüfwert kurzzeitig im Arbeitsspeicher gehalten. IP-Adressen werden von der Anwendung nicht gespeichert.</p>

        <h2>Speicherdauer und Löschung</h2>
        <p>Abgeschlossene Anfragen werden nach {days} Tagen gelöscht, einschließlich der zugehörigen Bilder. Auf Ihren Wunsch löschen wir Ihre Daten früher, soweit keine gesetzlichen Aufbewahrungspflichten entgegenstehen.</p>

        <h2>Noch zu ergänzen</h2>
        <ul>
          <li>Rechtsgrundlagen der Verarbeitung</li>
          <li>Hosting-Anbieter und weitere Auftragsverarbeiter</li>
          <li>E-Mail-Dienstleister, sobald ein Versand angebunden ist</li>
          <li>Ihre Rechte als betroffene Person und die zuständige Aufsichtsbehörde</li>
        </ul>
      </div>
    </>
  )
}
