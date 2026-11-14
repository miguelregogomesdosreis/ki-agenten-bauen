import Link from 'next/link'
import { Flash } from '@/components/AdminBits'
import { requireAdmin } from '@/lib/auth'
import { all, get, isDemoMode } from '@/lib/db'
import { formatDateTime } from '@/lib/domain'
import { mailIsLive } from '@/lib/mail'
import { isIndexable } from '@/lib/settings'

export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin()
  const n = (sql: string) => Number(get<{ n: number }>(sql)?.n ?? 0)
  const stats = [
    { label: 'Neue Kauf- und Kontaktanfragen', value: n("SELECT COUNT(*) AS n FROM inquiries WHERE status = 'neu'"), href: '/admin/anfragen?typ=kauf' },
    { label: 'Neue Verkaufsanfragen', value: n("SELECT COUNT(*) AS n FROM sell_submissions WHERE status = 'neu'"), href: '/admin/anfragen?typ=verkauf' },
    { label: 'Neue Suchaufträge', value: n("SELECT COUNT(*) AS n FROM search_requests WHERE status = 'neu'"), href: '/admin/anfragen?typ=suche' },
    { label: 'Veröffentlichte Uhren', value: n("SELECT COUNT(*) AS n FROM watches WHERE status IN ('verfuegbar', 'reserviert')"), href: '/admin/uhren' },
    { label: 'Uhren im Entwurf', value: n("SELECT COUNT(*) AS n FROM watches WHERE status = 'entwurf'"), href: '/admin/uhren' },
  ]
  const recent = all<{ typ: string; id: number; label: string; created_at: string }>(
    `SELECT 'kauf' AS typ, id, CASE kind WHEN 'uhr' THEN 'Anfrage: ' || watch_label ELSE 'Kontaktanfrage' END AS label, created_at FROM inquiries
     UNION ALL SELECT 'verkauf', id, 'Verkaufsanfrage: ' || brand || ' ' || model, created_at FROM sell_submissions
     UNION ALL SELECT 'suche', id, 'Suchauftrag: ' || brand || ' ' || model, created_at FROM search_requests
     ORDER BY created_at DESC LIMIT 8`,
  )
  const demoWatches = n('SELECT COUNT(*) AS n FROM watches WHERE is_demo = 1')
  return (
    <>
      <div className="admin__head"><h1>Übersicht</h1></div>
      <Flash params={await searchParams} />
      <div className="cards">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="stat">
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </Link>
        ))}
      </div>
      <div className="admin-cols">
        <section className="panel">
          <h2>Zuletzt eingegangen</h2>
          {recent.length === 0 ? <p className="muted">Noch keine Anfragen.</p> : (
            <ul className="stack" style={{ listStyle: 'none' }}>
              {recent.map((r) => (
                <li key={`${r.typ}-${r.id}`}>
                  <Link href={`/admin/anfragen/${r.typ}/${r.id}`}>{r.label}</Link>
                  <div className="small muted">{formatDateTime(r.created_at)}</div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel">
          <h2>Betriebszustand</h2>
          <ul className="stack small" style={{ listStyle: 'none' }}>
            <li><span className={`tag ${isDemoMode() ? 'tag--warn' : 'tag--ok'}`}>{isDemoMode() ? 'Demo-Modus aktiv' : 'Demo-Modus aus'}</span></li>
            <li><span className={`tag ${mailIsLive() ? 'tag--ok' : 'tag--warn'}`}>{mailIsLive() ? 'E-Mail-Versand angebunden' : 'E-Mail-Versand nicht angebunden'}</span><br />Benachrichtigungen werden nur im Protokoll vermerkt, nicht verschickt.</li>
            <li><span className={`tag ${isIndexable() ? 'tag--ok' : 'tag--warn'}`}>{isIndexable() ? 'Indexierung erlaubt' : 'Indexierung gesperrt'}</span></li>
            {demoWatches > 0 && <li><span className="tag tag--warn">{demoWatches} Beispielangebote</span><br />Vor dem Livebetrieb löschen oder die Markierung „Beispielangebot“ entfernen.</li>}
          </ul>
        </section>
      </div>
    </>
  )
}
