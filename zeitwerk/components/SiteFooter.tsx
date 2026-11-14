import Link from 'next/link'
import { fullBrand, getSettings } from '@/lib/settings'

export function SiteFooter() {
  const s = getSettings()
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="wordmark">
              <span className="wordmark__name">{s.brand_name}</span>
              {s.brand_suffix && <span className="wordmark__suffix">{s.brand_suffix}</span>}
            </div>
            <p>Gebrauchte Uhren, mit Bedacht ausgewählt. Vermittlung im Auftrag der Eigentümer, persönlich betreut.</p>
          </div>
          <nav aria-label="Kaufen">
            <h2>Kaufen</h2>
            <ul>
              <li><Link href="/uhren">Uhren entdecken</Link></li>
              <li><Link href="/suchauftrag">Suchauftrag</Link></li>
              <li><Link href="/merkliste">Merkliste</Link></li>
            </ul>
          </nav>
          <nav aria-label="Verkaufen">
            <h2>Verkaufen</h2>
            <ul>
              <li><Link href="/verkaufen">Uhr verkaufen</Link></li>
              <li><Link href="/kommission">Kommission erklärt</Link></li>
            </ul>
          </nav>
          <nav aria-label="Über uns und Rechtliches">
            <h2>Haus</h2>
            <ul>
              <li><Link href="/magazin">Magazin</Link></li>
              <li><Link href="/ueber-uns">Über uns</Link></li>
              <li><Link href="/kontakt">Kontakt</Link></li>
              <li><Link href="/impressum">Impressum</Link></li>
              <li><Link href="/datenschutz">Datenschutz</Link></li>
            </ul>
          </nav>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {fullBrand(s)}. Arbeitsname, markenrechtlich nicht geprüft.</span>
          <span>Alle genannten Marken sind Eigentum ihrer jeweiligen Inhaber. Keine Verbindung zu den Herstellern.</span>
        </div>
      </div>
    </footer>
  )
}
