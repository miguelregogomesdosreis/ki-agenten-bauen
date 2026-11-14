import Link from 'next/link'
import { ACheck, AField, Flash } from '@/components/AdminBits'
import { requireAdmin } from '@/lib/auth'
import { listAllArticles, listAuthors } from '@/lib/articles'
import { formatDate } from '@/lib/domain'
import { saveAuthor } from '../../actions'

export const metadata = { title: 'Magazin' }

export default async function AdminMagazine({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin()
  const articles = listAllArticles()
  const authors = listAuthors()
  return (
    <>
      <div className="admin__head">
        <h1>Magazin</h1>
        <Link href="/admin/magazin/neu" className="btn btn--primary btn--small">Beitrag anlegen</Link>
      </div>
      <Flash params={await searchParams} />
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Beitrag</th><th>Status</th><th>Autor</th><th>Aktualisiert</th></tr></thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id}>
                <td><Link href={`/admin/magazin/${a.id}`}>{a.title}</Link><div className="small muted">{a.category?.name ?? 'Ohne Kategorie'}</div></td>
                <td>
                  <span className={a.status === 'veroeffentlicht' ? 'tag tag--ok' : 'tag'}>{a.status === 'veroeffentlicht' ? 'Sichtbar' : 'Verborgen'}</span>{' '}
                  {a.needsReview && <span className="tag tag--warn">Ungeprüft</span>}
                </td>
                <td>{a.author?.name ?? '–'}</td>
                <td>{formatDate(a.updatedAt)}</td>
              </tr>
            ))}
            {articles.length === 0 && <tr><td colSpan={4} className="muted">Noch keine Beiträge.</td></tr>}
          </tbody>
        </table>
      </div>

      <section className="panel">
        <h2>Autoren</h2>
        <p className="small muted">Nur reale Personen mit nachprüfbaren Angaben eintragen. Platzhalter bleiben als solche markiert und erscheinen nicht in strukturierten Daten.</p>
        {[...authors, null].map((au) => (
          <details key={au?.id ?? 'neu'} className="filter-group">
            <summary>{au ? `${au.name}${au.isPlaceholder ? ' (Platzhalter)' : ''}` : 'Autor hinzufügen'}</summary>
            <form action={saveAuthor} className="form" style={{ paddingBottom: 18 }}>
              {au && <input type="hidden" name="id" value={au.id} />}
              <div className="form-grid">
                <AField name="name" label="Name" defaultValue={au?.name} required />
                <AField name="role" label="Funktion" defaultValue={au?.role} />
                <AField name="bio" label="Kurzbiografie" textarea rows={3} full defaultValue={au?.bio} />
                <div className="field field--full"><ACheck name="is_placeholder" label="Platzhalter (keine reale Person)" defaultChecked={au?.isPlaceholder ?? false} /></div>
              </div>
              <div><button type="submit" className="btn btn--small">Autor speichern</button></div>
            </form>
          </details>
        ))}
      </section>
    </>
  )
}
