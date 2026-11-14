import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { get } from '@/lib/db'
import { getSettings } from '@/lib/settings'
import { logout } from '../actions'

export const metadata: Metadata = { title: { default: 'Verwaltung', template: '%s | Verwaltung' }, robots: { index: false, follow: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin()
  const s = getSettings()
  const open = Number(
    get<{ n: number }>(
      "SELECT (SELECT COUNT(*) FROM inquiries WHERE status = 'neu') + (SELECT COUNT(*) FROM sell_submissions WHERE status = 'neu') + (SELECT COUNT(*) FROM search_requests WHERE status = 'neu') AS n",
    )?.n ?? 0,
  )
  return (
    <div className="admin">
      <aside className="admin__side on-dark">
        <Link href="/admin" className="wordmark">
          <span className="wordmark__name">{s.brand_name}</span>
          <span className="wordmark__suffix">Verwaltung</span>
        </Link>
        <nav aria-label="Verwaltung">
          <ul className="admin__nav">
            <li><Link href="/admin">Übersicht</Link></li>
            <li><Link href="/admin/anfragen">Anfragen {open > 0 && <span className="tag">{open} neu</span>}</Link></li>
            <li><Link href="/admin/uhren">Uhren</Link></li>
            <li><Link href="/admin/magazin">Magazin</Link></li>
            <li><Link href="/admin/einstellungen">Einstellungen</Link></li>
            <li><Link href="/admin/protokoll">Protokoll</Link></li>
            <li><Link href="/" target="_blank">Website ansehen ↗</Link></li>
          </ul>
        </nav>
        <div className="admin__user">
          <span>{admin.email}</span>
          <form action={logout}>
            <button type="submit" className="btn btn--small btn--light">Abmelden</button>
          </form>
        </div>
      </aside>
      <main className="admin__main">{children}</main>
    </div>
  )
}
