import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/instrument-sans/wght.css'
import './globals.css'
import { fullBrand, getSettings, isIndexable, siteUrl } from '@/lib/settings'

// Inhalte stammen aus der Datenbank und werden bei jedem Aufruf serverseitig gerendert.
export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings()
  const brand = fullBrand(s)
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${brand} | Gebrauchte Luxusuhren kaufen und in Kommission verkaufen`, template: `%s | ${s.brand_name}` },
    description:
      'Kuratierte gebrauchte Luxusuhren entdecken und unverbindlich anfragen. Die eigene Uhr in Kommission verkaufen: persönlich betreut, mit transparentem Ablauf.',
    applicationName: s.brand_name,
    openGraph: { type: 'website', locale: 'de_DE', siteName: brand },
    // Solange SITE_INDEXABLE nicht "true" ist, bleibt die gesamte Website von der Indexierung ausgenommen.
    robots: isIndexable() ? { index: true, follow: true } : { index: false, follow: false },
    formatDetection: { telephone: false },
  }
}

export const viewport: Viewport = { themeColor: '#f5f0e6', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  )
}
