import Link from 'next/link'
import { HeaderNav } from '@/components/HeaderNav'
import { JsonLd } from '@/components/JsonLd'
import { SiteFooter } from '@/components/SiteFooter'
import { isDemoMode } from '@/lib/db'
import { fullBrand, getSettings, siteUrl } from '@/lib/settings'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = getSettings()
  return (
    <>
      <a className="skip-link" href="#inhalt">Zum Inhalt springen</a>
      {isDemoMode() && (
        <p className="demo-banner" role="note">
          <strong>Demo</strong>
          Alle Uhren sind Beispielangebote und stehen nicht zum Verkauf. Es werden keine E-Mails verschickt.
        </p>
      )}
      <header className="site-header">
        <div className="container site-header__inner">
          <Link href="/" className="wordmark" aria-label={`${fullBrand(s)}, zur Startseite`}>
            <span className="wordmark__name">{s.brand_name}</span>
            {s.brand_suffix && <span className="wordmark__suffix">{s.brand_suffix}</span>}
          </Link>
          <HeaderNav />
        </div>
      </header>
      <main id="inhalt">{children}</main>
      <SiteFooter />
      {/* Organization: nur Angaben, die tatsächlich hinterlegt sind. */}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: fullBrand(s),
          url: siteUrl(),
          ...(s.contact_email ? { email: s.contact_email } : {}),
          ...(s.contact_phone ? { telephone: s.contact_phone } : {}),
        }}
      />
    </>
  )
}
