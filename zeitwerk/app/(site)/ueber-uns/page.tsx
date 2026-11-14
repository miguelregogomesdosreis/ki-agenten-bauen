import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Über uns: Wie wir arbeiten',
  description: 'Wofür wir stehen: genaue Beschreibungen, klare Zuständigkeiten und eine saubere Trennung zwischen Verkäuferangaben und dokumentierten Prüfungen.',
  alternates: { canonical: '/ueber-uns' },
}

export default function AboutPage() {
  const s = getSettings()
  return (
    <>
      <Breadcrumbs items={[{ label: 'Über uns' }]} />
      <div className="container page-head">
        <p className="eyebrow">Über uns</p>
        <h1 className="h1">Wenige Uhren. <em>Dafür jede genau.</em></h1>
        <p className="lead">
          {s.brand_name} ist ein redaktionell betreutes Vermittlungsportal für gebrauchte Uhren. Kein offener Marktplatz, kein anonymes Inserat: Jede Uhr geht durch unsere Hände, bevor sie hier erscheint.
        </p>
      </div>

      <section className="section section--tight" aria-labelledby="grundsaetze">
        <div className="container split">
          <h2 className="h2" id="grundsaetze">Unsere Grundsätze</h2>
          <dl className="deflist">
            <div>
              <dt>Wir schreiben, was wir wissen</dt>
              <dd>Jede Angabe hat eine Herkunft. Was vom Verkäufer stammt, nennen wir Verkäuferangabe. Was wir geprüft haben, nennen wir mit Datum, Prüfer und Umfang.</dd>
            </div>
            <div>
              <dt>Wir versprechen nichts, was der Markt entscheidet</dt>
              <dd>Keine Renditeversprechen, keine Preisgarantien, keine Verkaufsfristen. Eine Uhr ist zum Tragen da.</dd>
            </div>
            <div>
              <dt>Wir setzen niemanden unter Druck</dt>
              <dd>Keine Countdown-Uhren, keine „nur noch heute“-Hinweise, keine erfundenen Bewertungen. Der Status einer Uhr entspricht dem tatsächlichen Stand.</dd>
            </div>
            <div>
              <dt>Wir schützen Ihre Daten</dt>
              <dd>Seriennummern erscheinen nie vollständig. Eingereichte Fotos und Unterlagen sind nur für uns einsehbar. <Link href="/datenschutz">Mehr zum Datenschutz.</Link></dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section section--paper section--rule" aria-labelledby="wer">
        <div className="container split">
          <h2 className="h2" id="wer">Wer hinter {s.brand_name} steht</h2>
          <div className="stack">
            <p className="notice notice--draft">
              <strong>Platzhalter</strong>
              Hier stehen künftig die verantwortlichen Personen mit Namen, Werdegang und Zuständigkeit. Diese Angaben liegen noch nicht vor und werden nicht erfunden.
            </p>
            <p className="muted">
              Betreiber: {s.company_name || <span className="placeholder">Angabe fehlt: Unternehmen</span>}. Vollständige Angaben finden Sie im <Link href="/impressum">Impressum</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--dark on-dark">
        <div className="container cta-band">
          <h2 className="h2">Lernen wir uns kennen.</h2>
          <div className="btn-row">
            <Link href="/kontakt" className="btn btn--champagne">Kontakt aufnehmen</Link>
            <Link href="/uhren" className="btn btn--light">Uhren entdecken</Link>
          </div>
        </div>
      </section>
    </>
  )
}
