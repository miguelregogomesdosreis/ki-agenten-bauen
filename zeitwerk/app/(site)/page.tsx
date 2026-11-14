import type { Metadata } from 'next'
import Link from 'next/link'
import { Faq } from '@/components/Faq'
import { LiveClock } from '@/components/LiveClock'
import { WatchCard } from '@/components/WatchCard'
import { WatchIllustration } from '@/components/WatchIllustration'
import { listPublishedArticles } from '@/lib/articles'
import { toCard } from '@/lib/cards'
import { formatDate } from '@/lib/domain'
import { getSettings } from '@/lib/settings'
import { getFeaturedWatches, listBrands } from '@/lib/watches'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function HomePage() {
  const s = getSettings()
  const featured = getFeaturedWatches(4)
  const brands = listBrands()
  const articles = listPublishedArticles(3)
  const heroWatch = featured.find((w) => w.illustration) ?? null
  const ankauf = s.ankauf_enabled === '1'

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow reveal">Gebrauchte Luxusuhren · Vermittlung in Kommission</p>
            <h1 className="display reveal reveal--2">
              Besondere Uhren. <em>Mit Bedacht ausgewählt.</em>
            </h1>
            <p className="lead reveal reveal--3">
              Wir vermitteln gebrauchte Uhren im Auftrag ihrer Eigentümer: genau beschrieben, ehrlich eingeordnet,
              persönlich betreut. Entdecken Sie die aktuelle Auswahl oder bieten Sie uns Ihre eigene Uhr an.
            </p>
            <div className="btn-row reveal reveal--3">
              <Link href="/uhren" className="btn btn--primary">Uhren entdecken</Link>
              <Link href="/verkaufen" className="btn">Uhr verkaufen</Link>
            </div>
            <ul className="hero__meta">
              <li>Anfragen sind unverbindlich</li>
              <li>Verkäuferangaben und Prüfungen klar getrennt</li>
              <li>Ein fester Ansprechpartner</li>
            </ul>
          </div>
          <figure className="hero__figure">
            <LiveClock>
              <WatchIllustration
                spec={heroWatch?.illustration ?? null}
                label="Illustration einer Armbanduhr mit schwarzem Zifferblatt"
              />
            </LiveClock>
            <figcaption className="hero__caption">Illustration, kein Produktfoto</figcaption>
          </figure>
        </div>
      </section>

      <section className="section" aria-labelledby="auswahl">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Aktuelle Auswahl</p>
              <h2 className="h2" id="auswahl">Ausgewählte Uhren</h2>
            </div>
            <Link href="/uhren" className="text-link">Alle Uhren ansehen</Link>
          </div>
          {featured.length > 0 ? (
            <ul className="watch-grid watch-grid--4">
              {featured.map((w) => (
                <li key={w.id}><WatchCard watch={toCard(w)} /></li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <h3 className="h3">Derzeit ist keine Uhr veröffentlicht.</h3>
              <p className="muted">Mit einem Suchauftrag erfahren Sie als Erste, wenn eine passende Uhr zu uns kommt.</p>
              <Link href="/suchauftrag" className="btn">Suchauftrag anlegen</Link>
            </div>
          )}
        </div>
      </section>

      <section className="section section--dark on-dark" aria-labelledby="verkaufen">
        <div className="container stack-lg">
          <div className="section-head">
            <div>
              <p className="eyebrow">Für Eigentümer</p>
              <h2 className="h2" id="verkaufen">Ihre Uhr verkaufen — <em>in drei Schritten</em></h2>
              <p className="lead">
                Sie müssen nichts versenden und nichts unterschreiben, um eine erste Einschätzung zu erhalten.
              </p>
            </div>
            <Link href="/verkaufen" className="btn btn--champagne">Uhr anbieten</Link>
          </div>
          <ol className="steps">
            <li>
              <h3 className="h3">Uhr und Unterlagen einreichen</h3>
              <p>Einige Angaben zur Uhr, drei Fotos, fertig. Das dauert etwa fünf Minuten.</p>
            </li>
            <li>
              <h3 className="h3">Einschätzung und Vorgehen besprechen</h3>
              <p>Wir melden uns persönlich, ordnen Ihre Uhr ein und besprechen, welcher Weg für Sie sinnvoll ist.</p>
            </li>
            <li>
              <h3 className="h3">Nach Vereinbarung vermarkten</h3>
              <p>Erst wenn die Konditionen schriftlich feststehen, übernehmen wir Präsentation, Anfragen und Abwicklung.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="kommission">
        <div className="container split">
          <div className="stack">
            <p className="eyebrow">Das Modell</p>
            <h2 className="h2" id="kommission">Kommission, offen erklärt</h2>
            <p className="lead">
              Beim Kommissionsverkauf bleibt die Uhr Ihr Eigentum, bis ein Käufer gefunden ist. Wir verkaufen in Ihrem
              Auftrag und werden nur dann vergütet, wenn es so vereinbart ist.
            </p>
            <p><Link href="/kommission" className="text-link">So funktioniert Kommission</Link></p>
          </div>
          <dl className="deflist">
            <div>
              <dt>Was wir übernehmen</dt>
              <dd>Begutachtung, Beschreibung, Fotografie, Präsentation, die Beantwortung von Anfragen und die Abwicklung des Verkaufs.</dd>
            </div>
            <div>
              <dt>Was Sie bereitstellen</dt>
              <dd>Die Uhr, vorhandene Unterlagen und Zubehör sowie Ihre Angaben zur Geschichte der Uhr.</dd>
            </div>
            <div>
              <dt>Wann Konditionen feststehen</dt>
              <dd>{s.commission_terms}</dd>
            </div>
            <div>
              <dt>Transport und Versicherung</dt>
              <dd>{s.logistics_terms}</dd>
            </div>
            <div>
              <dt>Was wir nicht versprechen</dt>
              <dd>Einen bestimmten Verkaufspreis oder eine bestimmte Verkaufsdauer. Beides hängt vom Markt ab, nicht von uns.</dd>
            </div>
          </dl>
        </div>
      </section>

      {brands.length > 0 && (
        <section className="section section--paper section--rule" aria-labelledby="marken">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Sortiment</p>
                <h2 className="h2" id="marken">Marken entdecken</h2>
              </div>
            </div>
            <ul className="brand-list">
              {brands.map((b) => (
                <li key={b.brand}>
                  <Link href={`/uhren?marke=${encodeURIComponent(b.brand)}`}>
                    {b.brand}
                    <span>{b.count} {b.count === 1 ? 'Uhr' : 'Uhren'}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="section section--rule" aria-labelledby="magazin">
          <div className="container">
            <div className="section-head">
              <div>
                <p className="eyebrow">Magazin</p>
                <h2 className="h2" id="magazin">Wissen, das beim Entscheiden hilft</h2>
              </div>
              <Link href="/magazin" className="text-link">Zum Magazin</Link>
            </div>
            <ul className="article-grid">
              {articles.map((a) => (
                <li key={a.id} className="article-card">
                  <div className="article-card__meta">
                    {a.category && <span className="eyebrow">{a.category.name}</span>}
                    <span>{formatDate(a.publishedAt)}</span>
                    {a.needsReview && <span className="tag tag--warn">Entwurf</span>}
                  </div>
                  <h3 className="h3"><Link href={`/magazin/${a.slug}`}>{a.title}</Link></h3>
                  <p className="muted">{a.excerpt}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section section--paper section--rule" aria-labelledby="faq">
        <div className="container split">
          <div className="stack">
            <p className="eyebrow">Häufige Fragen</p>
            <h2 className="h2" id="faq">Kurz beantwortet</h2>
            <p className="muted">Ihre Frage ist nicht dabei? <Link href="/kontakt">Schreiben Sie uns.</Link></p>
          </div>
          <Faq
            items={[
              {
                q: 'Was passiert, wenn ich eine Uhr anfrage?',
                a: (
                  <>
                    <p>Ihre Anfrage ist unverbindlich. Wir melden uns persönlich, beantworten Ihre Fragen und besprechen auf Wunsch weitere Fotos oder eine Besichtigung.</p>
                    <p>Ein Kauf kommt erst zustande, wenn Sie ihn ausdrücklich bestätigen. Über diese Website werden keine Zahlungen abgewickelt.</p>
                  </>
                ),
              },
              {
                q: 'Wie funktioniert der Verkauf in Kommission?',
                a: (
                  <p>
                    Sie beauftragen uns, Ihre Uhr zu verkaufen. Bis zum Verkauf bleibt sie Ihr Eigentum. Alle Konditionen halten wir vor Beginn schriftlich fest.{' '}
                    <Link href="/kommission">Der Ablauf im Detail.</Link>
                  </p>
                ),
              },
              {
                q: 'Kaufen Sie Uhren auch direkt an?',
                a: ankauf ? (
                  <p>Ja, in Einzelfällen. Wählen Sie im Verkaufsformular „Ankaufsangebot“. Ob ein Ankauf möglich ist, hängt von der Uhr ab.</p>
                ) : (
                  <p>Derzeit vermitteln wir ausschließlich in Kommission. Ein direkter Ankauf ist im Moment nicht möglich.</p>
                ),
              },
              {
                q: 'Welche Unterlagen brauche ich für eine Verkaufsanfrage?',
                a: (
                  <>
                    <p>Für die erste Anfrage genügen Angaben zur Uhr und drei Fotos: Vorderseite, Rückseite, Armband mit Schließe.</p>
                    <p>Box, Papiere und Servicebelege sind hilfreich, aber keine Voraussetzung. Eine Ausweiskopie benötigen wir für die Anfrage nicht.</p>
                  </>
                ),
              },
              {
                q: 'Sind die Uhren auf Echtheit geprüft?',
                a: (
                  <p>
                    Das steht bei jeder Uhr einzeln. Eine Prüfung nennen wir nur, wenn sie tatsächlich stattgefunden hat, mit Datum, Prüfer und Umfang. Was vom Verkäufer stammt, kennzeichnen wir als Verkäuferangabe. Fotos allein sind kein Echtheitsnachweis.
                  </p>
                ),
              },
              {
                q: 'Wie lange dauert ein Verkauf, und welchen Preis erziele ich?',
                a: (
                  <p>Das lässt sich nicht seriös zusagen. Wir nennen Ihnen eine begründete Einschätzung und vereinbaren mit Ihnen einen Mindestpreis. Eine Garantie für Preis oder Dauer geben wir nicht.</p>
                ),
              },
            ]}
          />
        </div>
      </section>

      <section className="section section--dark on-dark" aria-labelledby="kontakt-cta">
        <div className="container cta-band">
          <div className="stack">
            <p className="eyebrow">Persönlich</p>
            <h2 className="h2" id="kontakt-cta">Sie möchten erst einmal sprechen?</h2>
            <p className="lead">Schildern Sie uns Ihr Anliegen. Ob Kauf, Verkauf oder eine Frage zu einer bestimmten Referenz.</p>
          </div>
          <div className="btn-row">
            <Link href="/kontakt" className="btn btn--champagne">Kontakt aufnehmen</Link>
            <Link href="/suchauftrag" className="btn btn--light">Suchauftrag anlegen</Link>
          </div>
        </div>
      </section>
    </>
  )
}
