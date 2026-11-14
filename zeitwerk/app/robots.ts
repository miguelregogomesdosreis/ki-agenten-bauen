import type { MetadataRoute } from 'next'
import { isIndexable, siteUrl } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  // Ohne ausdrückliche Freigabe (SITE_INDEXABLE=true) bleibt die gesamte Website gesperrt.
  if (!isIndexable()) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/merkliste'] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
