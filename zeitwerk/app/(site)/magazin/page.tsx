import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { listPublishedArticles } from '@/lib/articles'
import { formatDate } from '@/lib/domain'

export const metadata: Metadata = {
  title: 'Magazin: Wissen rund um gebrauchte Uhren',
  description: 'Ratgeber zum Kauf und Verkauf gebrauchter Luxusuhren: sachlich, mit Quellen und ohne Renditeversprechen.',
  alternates: { canonical: '/magazin' },
}

export default function MagazinePage() {
  const articles = listPublishedArticles()
  const drafts = articles.some((a) => a.needsReview)
  return (
    <>
      <Breadcrumbs items={[{ label: 'Magazin' }]} />
      <div className="container page-head">
        <p className="eyebrow">Magazin</p>
        <h1 className="h1">Wissen, das beim Entscheiden hilft</h1>
        <p className="lead">Ratgeber zum Kaufen und Verkaufen gebrauchter Uhren. Sachlich, mit Quellen, ohne Renditeversprechen.</p>
        {drafts && (
          <p className="notice notice--draft">
            <strong>Redaktionelle Entwürfe</strong>
            Die markierten Beiträge sind fachlich und rechtlich noch nicht geprüft und von Suchmaschinen ausgenommen.
          </p>
        )}
      </div>
      <div className="container" style={{ paddingBottom: 'clamp(64px, 8vw, 112px)' }}>
        {articles.length === 0 ? (
          <div className="empty"><h2 className="h3">Noch sind keine Beiträge veröffentlicht.</h2></div>
        ) : (
          <ul className="article-grid">
            {articles.map((a) => (
              <li key={a.id} className="article-card">
                <div className="article-card__meta">
                  {a.category && <span className="eyebrow">{a.category.name}</span>}
                  <span>{formatDate(a.publishedAt)}</span>
                  {a.needsReview && <span className="tag tag--warn">Entwurf</span>}
                </div>
                <h2 className="h3"><Link href={`/magazin/${a.slug}`}>{a.title}</Link></h2>
                <p className="muted">{a.excerpt}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
