import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Gallery, type Slide } from '@/components/Gallery'
import { JsonLd } from '@/components/JsonLd'
import { InquiryForm } from '@/components/PublicForms'
import { TrackView } from '@/components/TrackView'
import { PriceLabel, WatchCard } from '@/components/WatchCard'
import { WatchIllustration } from '@/components/WatchIllustration'
import { WishlistButton } from '@/components/WishlistButton'
import { toCard } from '@/lib/cards'
import { isDemoMode } from '@/lib/db'
import { CONDITIONS, CONDITION_HINTS, MATERIALS, MOVEMENTS, WATCH_STATUSES, formatDate, formatDiameter } from '@/lib/domain'
import { getSettings, siteUrl } from '@/lib/settings'
import { mediaSrc, mediaSrcSet } from '@/lib/storage'
import { getPublicWatchBySlug, getRelatedWatches, watchTitle } from '@/lib/watches'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const w = getPublicWatchBySlug(slug)
  if (!w) return { title: 'Uhr nicht gefunden', robots: { index: false, follow: true } }
  const title = watchTitle(w)
  const description = [
    `${title}${w.year ? `, Baujahr ${w.year}` : ''}.`,
    `Zustand: ${CONDITIONS[w.condition]}.`,
    `${w.hasBox ? 'Mit Box' : 'Ohne Box'}, ${w.hasPapers ? 'mit Papieren' : 'ohne Papiere'}.`,
    'Unverbindlich anfragen.',
  ].join(' ')
  return {
    title,
    description,
    alternates: { canonical: `/uhren/${w.slug}` },
    openGraph: { title, description, type: 'website', url: `/uhren/${w.slug}` },
    // Beispielangebote und verkaufte Uhren gehören nicht in den Index.
    ...(w.isDemo || w.status === 'verkauft' ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function WatchPage({ params }: Props) {
  const { slug } = await params
  const w = getPublicWatchBySlug(slug)
  if (!w) notFound()
  const s = getSettings()
  const title = watchTitle(w)
  const name = `${w.brand} ${w.model}`
  const related = getRelatedWatches(w, 3)
  const canInquire = w.status === 'verfuegbar' || w.status === 'reserviert'

  const slides: Slide[] =
    w.images.length > 0
      ? w.images.map((img, i) => ({
          key: String(img.id),
          caption: img.alt || `${name}, Foto ${i + 1}`,
          // eslint-disable-next-line @next/next/no-img-element -- eigene, vorab skalierte WebP-Varianten
          thumb: <img src={mediaSrc(img.fileBase, 480)} alt="" width={84} height={84} loading="lazy" />,
          full: (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mediaSrc(img.fileBase, 1600)}
              srcSet={mediaSrcSet(img.fileBase)}
              sizes="(max-width: 900px) 100vw, 58vw"
              alt={img.alt || `${name}, Foto ${i + 1}`}
              width={img.width}
              height={img.height}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : undefined}
            />
          ),
        }))
      : [
          {
            key: 'gesamt',
            caption: 'Illustration, kein Foto des Angebots',
            thumb: <WatchIllustration spec={w.illustration} label="" />,
            full: <WatchIllustration spec={w.illustration} label={`Illustration: ${name}`} />,
          },
          {
            key: 'blatt',
            caption: 'Illustration des Zifferblatts, kein Foto des Angebots',
            thumb: <WatchIllustration spec={w.illustration} label="" detail />,
            full: <WatchIllustration spec={w.illustration} label={`Illustration des Zifferblatts: ${name}`} detail />,
          },
        ]

  // Product/Offer nur für echte Angebote mit sichtbarem Preis und tatsächlicher Verfügbarkeit.
  const offerable = !w.isDemo && w.priceEur != null && canInquire

  return (
    <>
      <TrackView watchId={w.id} brand={w.brand} reference={w.reference} />
      <Breadcrumbs items={[{ label: 'Uhren', href: '/uhren' }, { label: title }]} />

      <div className="container">
        {w.isDemo && (
          <p className="notice notice--demo" style={{ marginTop: 18 }}>
            <strong>Beispielangebot — nicht zum Verkauf</strong>
            Dieser Eintrag zeigt, wie ein Angebot aufgebaut ist. Uhr, Preis und Zustandsbeschreibung sind Beispieldaten.
          </p>
        )}

        <div className="detail">
          <Gallery slides={slides} title={title} />

          <div className="detail__info">
            <div className="stack">
              <p className="eyebrow">{w.brand}</p>
              <h1 className="h1">{w.model}</h1>
              <p className="muted">
                {[w.reference && `Referenz ${w.reference}`, w.year ? `Baujahr ${w.year}` : 'Baujahr unbekannt'].filter(Boolean).join(' · ')}
              </p>
            </div>

            <div className="detail__price">
              <PriceLabel watch={w} />
              <span className={`badge badge--${w.status}`}>{WATCH_STATUSES[w.status]}</span>
            </div>

            <ul className="keyfacts">
              <li><span>Zustand</span><strong>{CONDITIONS[w.condition]}</strong></li>
              <li><span>Box</span><strong>{w.hasBox ? 'Vorhanden' : 'Nicht vorhanden'}</strong></li>
              <li><span>Papiere</span><strong>{w.hasPapers ? 'Vorhanden' : 'Nicht vorhanden'}</strong></li>
            </ul>

            <p>{w.description}</p>

            <div className="btn-row">
              {canInquire ? (
                <a href="#anfrage" className="btn btn--primary">Diese Uhr anfragen</a>
              ) : (
                <Link href="/suchauftrag" className="btn btn--primary">Ähnliche Uhr suchen lassen</Link>
              )}
              <WishlistButton watchId={w.id} label={name} inline />
            </div>
            {w.status === 'reserviert' && (
              <p className="small muted">Diese Uhr ist für einen Interessenten reserviert. Sie können sich vormerken lassen.</p>
            )}
            {w.status === 'verkauft' && <p className="small muted">Diese Uhr ist verkauft und bleibt als Referenz sichtbar.</p>}
          </div>
        </div>
      </div>

      <section className="section section--paper section--rule" aria-label="Angaben zur Uhr">
        <div className="container detail-sections">
          <div className="block">
            <h2 className="h2">Technische Daten</h2>
            <dl className="spec-table">
              <div><dt>Marke</dt><dd>{w.brand}</dd></div>
              <div><dt>Modell</dt><dd>{w.model}</dd></div>
              <div><dt>Referenz</dt><dd>{w.reference || 'Nicht bekannt'}</dd></div>
              <div><dt>Baujahr</dt><dd>{w.year ?? 'Unbekannt'}</dd></div>
              <div><dt>Gehäuse</dt><dd>{MATERIALS[w.caseMaterial]}, {formatDiameter(w.diameterMm, w.caseSizeLabel)}</dd></div>
              <div><dt>Uhrwerk</dt><dd>{MOVEMENTS[w.movement]}{w.caliber && `, ${w.caliber}`}</dd></div>
              {w.dial && <div><dt>Zifferblatt</dt><dd>{w.dial}</dd></div>}
              {w.bracelet && <div><dt>Band</dt><dd>{w.bracelet}</dd></div>}
            </dl>
          </div>

          <div className="block">
            <h2 className="h2">Zustand</h2>
            <p><strong>{CONDITIONS[w.condition]}.</strong> {CONDITION_HINTS[w.condition]}</p>
            {w.conditionNotes && <p>{w.conditionNotes}</p>}
            <dl className="spec-table">
              <div><dt>Lieferumfang</dt><dd>{w.deliveryScope || 'Keine Angabe'}</dd></div>
              <div><dt>Box</dt><dd>{w.hasBox ? 'Vorhanden' : 'Nicht vorhanden'}</dd></div>
              <div><dt>Papiere</dt><dd>{w.hasPapers ? 'Vorhanden' : 'Nicht vorhanden'}</dd></div>
              <div><dt>Service</dt><dd>{w.serviceHistory || 'Keine Servicehistorie bekannt'}</dd></div>
            </dl>
            <p className="small muted">
              Seriennummern zeigen wir zum Schutz vor Missbrauch nicht öffentlich. Ernsthaften Interessenten nennen wir sie im persönlichen Gespräch.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--rule" aria-labelledby="herkunft">
        <div className="container split">
          <div className="stack">
            <p className="eyebrow">Transparenz</p>
            <h2 className="h2" id="herkunft">Woher diese Angaben stammen</h2>
            <p className="muted">Wir trennen, was uns der Verkäufer mitgeteilt hat, von dem, was wir selbst geprüft und dokumentiert haben.</p>
          </div>
          <div className="provenance">
            <div>
              <h3>Dokumentierte Prüfung</h3>
              {w.authCheck ? (
                <>
                  <p><strong>Echtheit geprüft</strong> am {formatDate(w.authCheck.date)} durch {w.authCheck.by}.</p>
                  <p>Umfang der Prüfung: {w.authCheck.scope}</p>
                </>
              ) : (
                <p>Für dieses Angebot ist keine Echtheitsprüfung dokumentiert. Fotos allein sind kein Echtheitsnachweis.</p>
              )}
            </div>
            <div>
              <h3>Angaben des Verkäufers</h3>
              <p>Baujahr, Servicehistorie und Lieferumfang beruhen auf den Angaben des Verkäufers, sofern nicht anders vermerkt.</p>
              {w.sellerStatements && <p>{w.sellerStatements}</p>}
            </div>
            <p className="small muted">Zuletzt aktualisiert am {formatDate(w.updatedAt)}.</p>
          </div>
        </div>
      </section>

      <section className="section section--dark on-dark" aria-labelledby="ablauf">
        <div className="container stack-lg">
          <div className="stack">
            <p className="eyebrow">Kaufablauf</p>
            <h2 className="h2" id="ablauf">So geht es nach Ihrer Anfrage weiter</h2>
          </div>
          <ol className="steps">
            <li>
              <h3 className="h3">Persönliche Antwort</h3>
              <p>Wir beantworten Ihre Fragen und senden auf Wunsch weitere Fotos oder Unterlagen.</p>
            </li>
            <li>
              <h3 className="h3">Besichtigung oder Details</h3>
              <p>Sie klären mit uns Zustand, Lieferumfang, Vertragspartner und Gewährleistung, bevor Sie sich entscheiden.</p>
            </li>
            <li>
              <h3 className="h3">Kauf nach Vereinbarung</h3>
              <p>Zahlung und Übergabe vereinbaren wir individuell. Über diese Website wird keine Zahlung abgewickelt.</p>
            </li>
          </ol>
        </div>
      </section>

      {canInquire && (
        <section className="section section--paper" id="anfrage" aria-labelledby="anfrage-titel">
          <div className="container split">
            <div className="stack">
              <p className="eyebrow">Unverbindlich</p>
              <h2 className="h2" id="anfrage-titel">Diese Uhr anfragen</h2>
              <p className="muted">{title}</p>
              <p className="muted">Ihre Anfrage verpflichtet Sie zu nichts. {s.response_note}</p>
            </div>
            <div className="form-panel">
              <InquiryForm watchId={w.id} watchLabel={name} brand={w.brand} reference={w.reference} demo={isDemoMode()} responseNote={s.response_note} />
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section section--rule" aria-labelledby="aehnlich">
          <div className="container">
            <div className="section-head">
              <h2 className="h2" id="aehnlich">Verwandte Uhren</h2>
              <Link href="/uhren" className="text-link">Alle Uhren</Link>
            </div>
            <ul className="watch-grid">
              {related.map((r) => (
                <li key={r.id}><WatchCard watch={toCard(r)} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {offerable && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: title,
            brand: { '@type': 'Brand', name: w.brand },
            model: w.model,
            ...(w.reference ? { mpn: w.reference } : {}),
            description: w.description,
            itemCondition: 'https://schema.org/UsedCondition',
            ...(w.images[0] ? { image: siteUrl() + mediaSrc(w.images[0].fileBase, 1600) } : {}),
            offers: {
              '@type': 'Offer',
              url: `${siteUrl()}/uhren/${w.slug}`,
              price: w.priceEur,
              priceCurrency: 'EUR',
              itemCondition: 'https://schema.org/UsedCondition',
              availability: w.status === 'verfuegbar' ? 'https://schema.org/InStock' : 'https://schema.org/LimitedAvailability',
            },
          }}
        />
      )}
    </>
  )
}
