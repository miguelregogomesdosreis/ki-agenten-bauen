import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Faq } from '@/components/Faq'
import { getSettings } from '@/lib/settings'

export const metadata: Metadata = {
  title: 'Kommissionsverkauf erklärt: So verkaufen wir Ihre Uhr',
  description: 'Was der Kommissionsverkauf einer Uhr bedeutet: wer was übernimmt, wann Konditionen vereinbart werden, wann eine Provision entsteht und wie Transport und Versicherung geregelt werden.',
  alternates: { canonical: '/kommission' },
}

export default function CommissionPage() {
  const s = getSettings()
  const ankauf = s.ankauf_enabled === '1'
  return (
    <>
      <Breadcrumbs items={[{ label: 'Kommission' }]} />
      <div className="container page-head">
        <p className="eyebrow">Das Modell</p>
        <h1 className="h1">Kommissionsverkauf, <em>ohne Kleingedrucktes</em></h1>
        <p className="lead">
          Sie beauftragen uns, Ihre Uhr zu verkaufen. Sie bleibt Ihr Eigentum, bis ein Käufer gefunden ist. Was das im Einzelnen heißt, steht auf dieser Seite.
        </p>
      </div>

      <section className="section section--tight" aria-labelledby="kurz">
        <div className="container split">
          <div className="stack">
            <h2 className="h2" id="kurz">Das Wichtigste in Kürze</h2>
            <p className="muted">Fünf Fragen, die sich jeder Eigentümer stellt. Und unsere Antworten darauf.</p>
          </div>
          <dl className="deflist">
            <div>
              <dt>Was übernehmen wir?</dt>
              <dd>Begutachtung und Beschreibung der Uhr, Fotografie, Präsentation im Katalog, Beantwortung aller Anfragen, Verhandlung im vereinbarten Rahmen und die Abwicklung des Verkaufs.</dd>
            </div>
            <div>
              <dt>Was stellen Sie bereit?</dt>
              <dd>Die Uhr, alle vorhandenen Unterlagen und Zubehörteile sowie Ihre Angaben zu Herkunft und Servicehistorie. Vor Vertragsschluss bitten wir um einen Nachweis, dass Sie über die Uhr verfügen dürfen.</dd>
            </div>
            <div>
              <dt>Wann werden Konditionen vereinbart?</dt>
              <dd>{s.commission_terms}</dd>
            </div>
            <div>
              <dt>Wann entsteht eine Provision?</dt>
              <dd>Grundsätzlich erst mit einem erfolgreichen Verkauf. Ob und welche Kosten anfallen, wenn kein Verkauf zustande kommt, steht ausdrücklich in Ihrer Vereinbarung. Ohne Ihre Zustimmung entstehen keine Kosten.</dd>
            </div>
            <div>
              <dt>Transport, Verwahrung, Versicherung?</dt>
              <dd>{s.logistics_terms}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section section--dark on-dark" aria-labelledby="ablauf">
        <div className="container stack-lg">
          <div className="stack">
            <p className="eyebrow">Ablauf</p>
            <h2 className="h2" id="ablauf">Von der Anfrage bis zur Abrechnung</h2>
          </div>
          <ol className="steps">
            <li>
              <h3 className="h3">Anfrage und Einschätzung</h3>
              <p>Sie senden Angaben und Fotos. Wir melden uns mit einer ersten Einordnung und besprechen Preisrahmen und Vorgehen.</p>
            </li>
            <li>
              <h3 className="h3">Vereinbarung und Übergabe</h3>
              <p>Die Konditionen werden schriftlich festgehalten. Erst danach übergeben Sie die Uhr. Ihr Zustand wird bei Übergabe dokumentiert.</p>
            </li>
            <li>
              <h3 className="h3">Vermarktung und Abrechnung</h3>
              <p>Wir bieten die Uhr an und halten Sie auf dem Laufenden. Nach dem Verkauf rechnen wir ab. Ohne Verkauf erhalten Sie Ihre Uhr zurück.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="ehrlich">
        <div className="container split">
          <div className="stack">
            <p className="eyebrow">Klartext</p>
            <h2 className="h2" id="ehrlich">Was Kommission nicht ist</h2>
          </div>
          <div className="stack-lg">
            <dl className="deflist">
              <div>
                <dt>Keine Preisgarantie</dt>
                <dd>Wir nennen Ihnen eine begründete Einschätzung und vereinbaren einen Mindestpreis. Ob der Markt ihn annimmt, können wir nicht zusagen.</dd>
              </div>
              <div>
                <dt>Keine Zeitzusage</dt>
                <dd>Manche Uhren finden in Tagen einen Käufer, andere brauchen Monate. Eine bestimmte Verkaufsdauer versprechen wir nicht.</dd>
              </div>
              <div>
                <dt>Kein Sofortgeld</dt>
                <dd>
                  Der Erlös fließt erst nach dem Verkauf.{' '}
                  {ankauf
                    ? 'Wenn Sie schneller Liquidität brauchen, fragen Sie im Formular ein Ankaufsangebot an.'
                    : 'Einen direkten Ankauf bieten wir derzeit nicht an.'}
                </dd>
              </div>
            </dl>
            <p className="notice">
              <strong>Hinweis</strong>
              Diese Seite beschreibt den üblichen Ablauf. Verbindlich ist allein die Vereinbarung, die wir mit Ihnen für Ihre Uhr treffen.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--paper section--rule" aria-labelledby="fragen">
        <div className="container split">
          <h2 className="h2" id="fragen">Fragen zur Kommission</h2>
          <Faq
            items={[
              { q: 'Wem gehört die Uhr während der Vermarktung?', a: <p>Ihnen. Das Eigentum geht erst mit dem Verkauf auf den Käufer über.</p> },
              { q: 'Kann ich die Uhr vorzeitig zurückverlangen?', a: <p>Die Bedingungen dafür legen wir gemeinsam in der Vereinbarung fest, bevor Sie die Uhr übergeben.</p> },
              { q: 'Wer legt den Angebotspreis fest?', a: <p>Wir schlagen einen Preis vor und begründen ihn. Die Entscheidung treffen Sie. Unter dem vereinbarten Mindestpreis verkaufen wir nicht ohne Ihre Zustimmung.</p> },
              { q: 'Muss die Uhr vor dem Verkauf zum Service?', a: <p>Nicht zwingend. Wenn wir einen Service für sinnvoll halten, sagen wir es und besprechen die Kosten vorab mit Ihnen.</p> },
              { q: 'Was ist mit Uhren ohne Box und Papiere?', a: <p>Sie lassen sich ebenfalls vermitteln. Fehlende Unterlagen wirken sich in der Regel auf den Preis aus. <Link href="/magazin/box-und-papiere-was-sie-belegen">Mehr dazu im Magazin.</Link></p> },
            ]}
          />
        </div>
      </section>

      <section className="section section--dark on-dark" aria-labelledby="los">
        <div className="container cta-band">
          <div className="stack">
            <h2 className="h2" id="los">Bereit für eine erste Einschätzung?</h2>
            <p className="lead">Unverbindlich. Ohne Ausweiskopie, ohne Versand.</p>
          </div>
          <div className="btn-row">
            <Link href="/verkaufen" className="btn btn--champagne">Uhr anbieten</Link>
            <Link href="/kontakt" className="btn btn--light">Erst eine Frage stellen</Link>
          </div>
        </div>
      </section>
    </>
  )
}
