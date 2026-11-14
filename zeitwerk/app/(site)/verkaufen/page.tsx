import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { SellWizard } from '@/components/SellWizard'
import { isDemoMode } from '@/lib/db'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Uhr verkaufen: in Kommission oder per Anfrage',
  description: 'Bieten Sie uns Ihre Luxusuhr an: wenige Angaben, drei Fotos, eine persönliche Einschätzung. Unverbindlich und ohne Ausweiskopie.',
  alternates: { canonical: '/verkaufen' },
}

export default function SellPage() {
  const s = getSettings()
  return (
    <>
      <Breadcrumbs items={[{ label: 'Uhr verkaufen' }]} />
      <div className="container page-head">
        <p className="eyebrow">Für Eigentümer</p>
        <h1 className="h1">Ihre Uhr verkaufen</h1>
        <p className="lead">
          Fünf kurze Schritte, etwa fünf Minuten. Danach melden wir uns persönlich mit einer ersten Einschätzung. Unverbindlich für beide Seiten.
        </p>
      </div>
      <div className="container split split--form-first" style={{ paddingBottom: 'clamp(64px, 8vw, 112px)' }}>
        <aside className="stack-lg" aria-label="Hinweise zum Ablauf">
          <dl className="deflist">
            <div>
              <dt>Was Sie brauchen</dt>
              <dd>Marke und Modell, eine Einschätzung des Zustands und drei Fotos: Vorderseite, Rückseite, Armband mit Schließe.</dd>
            </div>
            <div>
              <dt>Was wir nicht verlangen</dt>
              <dd>Keine Ausweiskopie, keine Zusendung der Uhr, keine Unterschrift. Das klären wir erst, wenn Sie sich für einen Verkauf entscheiden.</dd>
            </div>
            <div>
              <dt>Was Sie erhalten</dt>
              <dd>Eine persönliche Rückmeldung. Keine automatische Bewertung und keine Preisgarantie: Eine belastbare Einschätzung braucht einen Blick auf die Uhr.</dd>
            </div>
          </dl>
          <p><Link href="/kommission" className="text-link">Kommission erklärt</Link></p>
        </aside>
        <SellWizard ankaufEnabled={s.ankauf_enabled === '1'} demo={isDemoMode()} responseNote={s.response_note} />
      </div>
    </>
  )
}
