import type { MetadataRoute } from 'next'
import { listSitemapArticles } from '@/lib/articles'
import { siteUrl } from '@/lib/settings'
import { listSitemapWatches } from '@/lib/watches'

export const dynamic = 'force-dynamic'

// Enthält nur indexierbare Seiten: keine Filter-URLs, keine Beispielangebote,
// keine ungeprüften Magazinentwürfe, keine Rechtsseiten im Entwurfsstand.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  const pages = ['', '/uhren', '/verkaufen', '/kommission', '/suchauftrag', '/magazin', '/ueber-uns', '/kontakt']
  const date = (d: string) => new Date(d.includes('T') ? d : d.replace(' ', 'T') + 'Z')
  return [
    ...pages.map((p) => ({ url: base + (p || '/') })),
    ...listSitemapWatches().map((w) => ({ url: `${base}/uhren/${w.slug}`, lastModified: date(w.updatedAt) })),
    ...listSitemapArticles().map((a) => ({ url: `${base}/magazin/${a.slug}`, lastModified: date(a.updatedAt) })),
  ]
}
