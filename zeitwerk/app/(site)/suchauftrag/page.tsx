import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { SearchRequestForm } from '@/components/PublicForms'
import { isDemoMode } from '@/lib/db'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Suchauftrag: Wir halten Ausschau nach Ihrer Uhr',
  description: 'Sie suchen eine bestimmte Uhr? Hinterlegen Sie Marke, Modell und Budget. Wir melden uns, sobald eine passende Uhr zu uns kommt. Unverbindlich.',
  alternates: { canonical: '/suchauftrag' },
}

export default function SearchRequestPage() {
  const s = getSettings()
  return (
    <>
      <Breadcrumbs items={[{ label: 'Suchauftrag' }]} />
      <div className="container split" style={{ paddingBlock: 'clamp(40px, 6vw, 88px) clamp(64px, 8vw, 112px)' }}>
        <div className="stack">
          <p className="eyebrow">Für Suchende</p>
          <h1 className="h1">Nicht dabei, was Sie suchen?</h1>
          <p className="lead">Sagen Sie uns, welche Uhr es sein soll. Wir melden uns, sobald eine passende zu uns kommt.</p>
          <dl className="deflist" style={{ marginTop: 16 }}>
            <div><dt>Unverbindlich</dt><dd>Ein Suchauftrag verpflichtet Sie zu nichts und kostet nichts.</dd></div>
            <div><dt>Ohne Versprechen</dt><dd>Wir können nicht zusagen, dass oder wann wir eine passende Uhr finden.</dd></div>
            <div><dt>Jederzeit beendbar</dt><dd>Eine kurze Nachricht genügt, und wir löschen Ihren Suchauftrag.</dd></div>
          </dl>
        </div>
        <div className="form-panel">
          <SearchRequestForm demo={isDemoMode()} responseNote={s.response_note} />
        </div>
      </div>
    </>
  )
}
