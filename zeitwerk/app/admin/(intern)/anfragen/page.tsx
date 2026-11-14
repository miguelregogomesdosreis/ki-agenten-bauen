import Link from 'next/link'
import { Flash } from '@/components/AdminBits'
import { requireFullAdmin } from '@/lib/auth'
import { all, get } from '@/lib/db'
import { INQUIRY_STATUSES, SALE_TYPES, SEARCH_STATUSES, SELL_STATUSES, formatDateTime } from '@/lib/domain'

export const metadata = { title: 'Anfragen' }

type Row = { id: number; title: string; sub: string; person: string; status: string; created_at: string }

export default async function AdminRequests({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireFullAdmin()
  const sp = await searchParams
  const typ = sp.typ === 'verkauf' || sp.typ === 'suche' ? sp.typ : 'kauf'
  const count = (table: string) => Number(get<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table} WHERE status = 'neu'`)?.n ?? 0)
  const tabs = [
    { typ: 'kauf', label: 'Kauf und Kontakt', neu: count('inquiries') },
    { typ: 'verkauf', label: 'Verkaufsanfragen', neu: count('sell_submissions') },
    { typ: 'suche', label: 'Suchaufträge', neu: count('search_requests') },
  ]
  let rows: Row[]
  let labels: Record<string, string>
  if (typ === 'verkauf') {
    labels = SELL_STATUSES
    rows = all<Row & { sale_type: keyof typeof SALE_TYPES }>(
      "SELECT id, brand || ' ' || model AS title, sale_type, name AS person, status, created_at FROM sell_submissions ORDER BY (status = 'neu') DESC, created_at DESC LIMIT 200",
    ).map((r) => ({ ...r, sub: SALE_TYPES[r.sale_type] }))
  } else if (typ === 'suche') {
    labels = SEARCH_STATUSES
    rows = all<Row>(
      "SELECT id, brand || ' ' || model AS title, CASE WHEN budget_eur IS NULL THEN 'ohne Budgetangabe' ELSE 'bis ' || budget_eur || ' €' END AS sub, email AS person, status, created_at FROM search_requests ORDER BY (status = 'neu') DESC, created_at DESC LIMIT 200",
    )
  } else {
    labels = INQUIRY_STATUSES
    rows = all<Row>(
      "SELECT id, CASE kind WHEN 'uhr' THEN watch_label ELSE 'Kontaktanfrage' END AS title, CASE kind WHEN 'uhr' THEN 'Kaufanfrage' ELSE 'Allgemein' END AS sub, name AS person, status, created_at FROM inquiries ORDER BY (status = 'neu') DESC, created_at DESC LIMIT 200",
    )
  }
  return (
    <>
      <div className="admin__head"><h1>Anfragen</h1></div>
      <Flash params={sp} />
      <ul className="tabs">
        {tabs.map((t) => (
          <li key={t.typ}>
            <Link href={`/admin/anfragen?typ=${t.typ}`} aria-current={t.typ === typ ? 'page' : undefined}>
              {t.label} {t.neu > 0 && <span className="tag tag--new">{t.neu}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Vorgang</th><th>Von</th><th>Bearbeitungsstatus</th><th>Eingang</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/admin/anfragen/${typ}/${r.id}`}>{r.title}</Link><div className="small muted">{r.sub}</div></td>
                <td>{r.person}</td>
                <td><span className={r.status === 'neu' ? 'tag tag--new' : 'tag'}>{labels[r.status] ?? r.status}</span></td>
                <td>{formatDateTime(r.created_at)}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="muted">Keine Einträge.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
