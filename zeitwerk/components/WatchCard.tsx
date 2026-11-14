import Link from 'next/link'
import { CONDITIONS, WATCH_STATUSES, formatPrice, type Condition, type WatchStatus } from '@/lib/domain'
import type { IllustrationSpec } from '@/lib/watches'
import { WatchIllustration } from './WatchIllustration'
import { WishlistButton } from './WishlistButton'

export type CardWatch = {
  id: number
  slug: string
  brand: string
  model: string
  reference: string
  year: number | null
  condition: Condition
  priceEur: number | null
  priceOnRequest: boolean
  status: WatchStatus
  isDemo: boolean
  illustration: IllustrationSpec | null
  image: { src: string; srcSet?: string; alt: string } | null
}

export function PriceLabel({ watch }: { watch: Pick<CardWatch, 'priceEur' | 'priceOnRequest' | 'isDemo'> }) {
  if (watch.priceOnRequest || watch.priceEur == null) return <span className="price price--request">Preis auf Anfrage</span>
  return (
    <span className="price">
      {formatPrice(watch.priceEur)}
      {watch.isDemo && <span className="price-note">Beispielpreis</span>}
    </span>
  )
}

export function WatchCard({ watch, eager = false }: { watch: CardWatch; eager?: boolean }) {
  const name = `${watch.brand} ${watch.model}`
  return (
    <article className="watch-card">
      <div className="watch-card__media">
        {watch.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- eigene, vorab skalierte WebP-Varianten
          <img
            src={watch.image.src}
            srcSet={watch.image.srcSet}
            sizes="(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 25vw"
            alt={watch.image.alt || name}
            width={480}
            height={600}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        ) : (
          <WatchIllustration spec={watch.illustration} label={`Illustration: ${name}`} />
        )}
        {watch.isDemo && <span className="watch-card__flag">Beispielangebot · nicht zum Verkauf</span>}
      </div>
      <WishlistButton watchId={watch.id} label={name} />
      <div className="watch-card__body">
        <span className="watch-card__brand">{watch.brand}</span>
        <h3 className="watch-card__title">
          <Link href={`/uhren/${watch.slug}`}>{watch.model}</Link>
        </h3>
        <p className="watch-card__meta">
          {[watch.reference && `Ref. ${watch.reference}`, watch.year ? String(watch.year) : 'Baujahr unbekannt', CONDITIONS[watch.condition]]
            .filter(Boolean)
            .join(' · ')}
        </p>
        <div className="watch-card__foot">
          <PriceLabel watch={watch} />
          <span className={`badge badge--${watch.status}`}>{WATCH_STATUSES[watch.status]}</span>
        </div>
      </div>
    </article>
  )
}
