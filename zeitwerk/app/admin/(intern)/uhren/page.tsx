import Link from 'next/link'
import { Flash } from '@/components/AdminBits'
import { requireAdmin } from '@/lib/auth'
import { all } from '@/lib/db'
import { WATCH_STATUSES, formatDate, formatPrice, type WatchStatus } from '@/lib/domain'

export const metadata = { title: 'Uhren' }

export default async function AdminWatches({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin()
  const rows = all<{ id: number; slug: string; brand: string; model: string; reference: string; status: WatchStatus; price_eur: number | null; price_on_request: number; is_demo: number; updated_at: string; images: number }>(
    `SELECT w.id, w.slug, w.brand, w.model, w.reference, w.status, w.price_eur, w.price_on_request, w.is_demo, w.updated_at,
       (SELECT COUNT(*) FROM watch_images i WHERE i.watch_id = w.id) AS images
     FROM watches w ORDER BY CASE w.status WHEN 'entwurf' THEN 0 WHEN 'verfuegbar' THEN 1 WHEN 'reserviert' THEN 2 WHEN 'verkauft' THEN 3 ELSE 4 END, w.updated_at DESC`,
  )
  return (
    <>
      <div className="admin__head">
        <h1>Uhren</h1>
        <Link href="/admin/uhren/neu" className="btn btn--primary btn--small">Uhr anlegen</Link>
      </div>
      <Flash params={await searchParams} />
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr><th>Uhr</th><th>Status</th><th>Preis</th><th>Fotos</th><th>Geändert</th><th><span className="sr-only">Aktionen</span></th></tr>
          </thead>
          <tbody>
            {rows.map((w) => (
              <tr key={w.id}>
                <td>
                  <Link href={`/admin/uhren/${w.id}`}>{w.brand} {w.model}</Link>
                  <div className="small muted">Ref. {w.reference || '–'} {w.is_demo ? <span className="tag tag--warn">Beispiel</span> : null}</div>
                </td>
                <td><span className={`badge badge--${w.status}`}>{WATCH_STATUSES[w.status]}</span></td>
                <td className="tnum">{w.price_on_request || w.price_eur == null ? 'auf Anfrage' : formatPrice(w.price_eur)}</td>
                <td className="tnum">{w.images}</td>
                <td>{formatDate(w.updated_at)}</td>
                <td>{w.status !== 'entwurf' && w.status !== 'archiviert' && <Link href={`/uhren/${w.slug}`} target="_blank">Ansehen ↗</Link>}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="muted">Noch keine Uhren angelegt.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  )
}
