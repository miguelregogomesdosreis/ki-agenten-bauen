import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { JsonLd } from '@/components/JsonLd'
import { Markdown } from '@/components/Markdown'
import { WatchCard } from '@/components/WatchCard'
import { getPublishedArticle, getRelatedArticles } from '@/lib/articles'
import { toCard } from '@/lib/cards'
import { formatDate } from '@/lib/domain'
import { fullBrand, getSettings, siteUrl } from '@/lib/settings'
import { getFeaturedWatches, getWatchesByBrands } from '@/lib/watches'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = getPublishedArticle(slug)
  if (!a) return { title: 'Beitrag nicht gefunden', robots: { index: false, follow: true } }
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/magazin/${a.slug}` },
    openGraph: { type: 'article', title: a.title, description: a.excerpt, url: `/magazin/${a.slug}`, publishedTime: a.publishedAt ?? undefined, modifiedTime: a.updatedAt },
    // Ungeprüfte Entwürfe bleiben sichtbar, aber außerhalb des Index.
    ...(a.needsReview ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const a = getPublishedArticle(slug)
  if (!a) notFound()
  const s = getSettings()
  const related = getRelatedArticles(a, 2)
  const byBrand = getWatchesByBrands(a.relatedBrands, 2)
  const watches = byBrand.length > 0 ? byBrand : getFeaturedWatches(2)
  const iso = (d: string | null) => (d ? new Date(d.includes('T') ? d : d.replace(' ', 'T') + 'Z').toISOString() : undefined)

  return (
    <>
      <Breadcrumbs items={[{ label: 'Magazin', href: '/magazin' }, { label: a.title }]} />
      <article className="container">
        <header className="article-head">
          {a.needsReview && (
            <p className="notice notice--draft">
              <strong>Entwurf — fachlich und rechtlich noch nicht geprüft</strong>
              Dieser Beitrag ist ein redaktioneller Entwurf und keine Rechtsberatung. Vor der Veröffentlichung müssen Inhalt, Quellen und Autorenangabe geprüft werden.
            </p>
          )}
          {a.category && <p className="eyebrow">{a.category.name}</p>}
          <h1 className="h1">{a.title}</h1>
          <p className="lead">{a.excerpt}</p>
          <div className="byline">
            {a.author && (
              <span>
                Von {a.author.name}
                {a.author.isPlaceholder && <> <span className="placeholder">Platzhalter-Autor</span></>}
              </span>
            )}
            <span>Veröffentlicht: <time dateTime={iso(a.publishedAt)}>{formatDate(a.publishedAt)}</time></span>
            <span>Aktualisiert: <time dateTime={iso(a.updatedAt)}>{formatDate(a.updatedAt)}</time></span>
          </div>
        </header>

        <div className="article-layout">
          <div className="prose">
            {a.keyPoints.length > 0 && (
              <aside className="keypoints" aria-labelledby="kurz-gefasst">
                <h2 id="kurz-gefasst">Kurz gefasst</h2>
                <ul>
                  {a.keyPoints.map((k) => <li key={k}>{k}</li>)}
                </ul>
              </aside>
            )}
            <Markdown source={a.body} />
            <section className="sources" aria-labelledby="quellen">
              <h2 id="quellen" className="eyebrow">Quellen</h2>
              {a.sources.length > 0 ? (
                <ol>
                  {a.sources.map((src) => (
                    <li key={src.label}>
                      {src.url ? <a href={src.url} rel="noopener noreferrer">{src.label}</a> : src.label}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted">Für diesen Beitrag sind noch keine Quellen hinterlegt. Er gibt den Kenntnisstand der Redaktion wieder.</p>
              )}
            </section>
          </div>

          <aside className="stack-lg" aria-label="Weiterführendes">
            {related.length > 0 && (
              <div className="aside-box">
                <h2 className="eyebrow">Weiterlesen</h2>
                {related.map((r) => (
                  <p key={r.id}><Link href={`/magazin/${r.slug}`} className="h3" style={{ fontFamily: 'var(--font-serif)' }}>{r.title}</Link></p>
                ))}
              </div>
            )}
            {watches.length > 0 && (
              <div className="aside-box">
                <h2 className="eyebrow">Passende Uhren</h2>
                {watches.map((w) => <WatchCard key={w.id} watch={toCard(w)} />)}
              </div>
            )}
          </aside>
        </div>
      </article>

      {!a.needsReview && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: a.title,
            description: a.excerpt,
            datePublished: iso(a.publishedAt),
            dateModified: iso(a.updatedAt),
            mainEntityOfPage: `${siteUrl()}/magazin/${a.slug}`,
            ...(a.author && !a.author.isPlaceholder ? { author: { '@type': 'Person', name: a.author.name } } : {}),
            publisher: { '@type': 'Organization', name: fullBrand(s) },
          }}
        />
      )}
    </>
  )
}
