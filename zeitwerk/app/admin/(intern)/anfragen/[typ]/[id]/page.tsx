import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ConfirmDelete, Flash } from '@/components/AdminBits'
import { requireFullAdmin } from '@/lib/auth'
import { all, get } from '@/lib/db'
import {
  BOX_PAPERS_PREFS, CONDITIONS, FILE_KINDS, INQUIRY_STATUSES, SALE_TYPES, SEARCH_STATUSES, SELL_STATUSES, TRISTATE,
  formatDateTime, formatPrice,
} from '@/lib/domain'
import { addNote, deleteRequest, setRequestStatus } from '../../../../actions'

export const metadata = { title: 'Anfrage' }

type Row = Record<string, string | number | null>
const CONFIG = {
  kauf: { table: 'inquiries', entity: 'inquiry', statuses: INQUIRY_STATUSES },
  verkauf: { table: 'sell_submissions', entity: 'sell', statuses: SELL_STATUSES },
  suche: { table: 'search_requests', entity: 'search', statuses: SEARCH_STATUSES },
} as const

export default async function AdminRequest({ params, searchParams }: { params: Promise<{ typ: string; id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireFullAdmin()
  const { typ, id } = await params
  if (!(typ in CONFIG)) notFound()
  const cfg = CONFIG[typ as keyof typeof CONFIG]
  const r = get<Row>(`SELECT * FROM ${cfg.table} WHERE id = ?`, Number(id) || -1)
  if (!r) notFound()
  const notes = all<{ id: number; body: string; created_at: string; email: string | null }>(
    'SELECT n.id, n.body, n.created_at, u.email FROM notes n LEFT JOIN admin_users u ON u.id = n.admin_id WHERE n.entity = ? AND n.entity_id = ? ORDER BY n.created_at DESC',
    cfg.entity,
    Number(r.id),
  )
  const files = typ === 'verkauf' ? all<{ id: number; kind: keyof typeof FILE_KINDS }>('SELECT id, kind FROM sell_files WHERE submission_id = ? ORDER BY id', Number(r.id)) : []
  const watch = typ === 'kauf' && r.watch_id ? get<{ id: number; status: string }>('SELECT id, status FROM watches WHERE id = ?', Number(r.watch_id)) : null
  const s = (k: string) => String(r[k] ?? '')
  const money = (k: string) => (r[k] == null ? 'keine Angabe' : formatPrice(Number(r[k])))
  const contact = (
    <>
      <div><dt>E-Mail</dt><dd><a href={`mailto:${s('email')}`}>{s('email')}</a></dd></div>
      {'phone' in r && <div><dt>Telefon</dt><dd>{s('phone') || '–'}</dd></div>}
      {'preferred_contact' in r && <div><dt>Kontaktweg</dt><dd>{s('preferred_contact') === 'telefon' ? 'Telefon' : 'E-Mail'}</dd></div>}
    </>
  )
  const title = typ === 'verkauf' ? `Verkaufsanfrage: ${s('brand')} ${s('model')}` : typ === 'suche' ? `Suchauftrag: ${s('brand')} ${s('model')}` : s('kind') === 'uhr' ? `Kaufanfrage: ${s('watch_label')}` : 'Kontaktanfrage'

  return (
    <>
      <div className="admin__head">
        <div>
          <p className="small"><Link href={`/admin/anfragen?typ=${typ}`}>← Alle Anfragen</Link></p>
          <h1>{title}</h1>
          <p className="small muted">Eingegangen am {formatDateTime(s('created_at'))}</p>
        </div>
      </div>
      <Flash params={await searchParams} />

      <div className="admin-cols">
        <div className="stack-lg">
          <section className="panel">
            <h2>Angaben</h2>
            <dl className="spec-table">
              {typ === 'kauf' && (
                <>
                  <div><dt>Name</dt><dd>{s('name')}</dd></div>
                  {contact}
                  {watch && <div><dt>Uhr</dt><dd><Link href={`/admin/uhren/${watch.id}`}>{s('watch_label')}</Link> (Produktstatus: {watch.status})</dd></div>}
                  <div><dt>Nachricht</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{s('message') || '–'}</dd></div>
                </>
              )}
              {typ === 'verkauf' && (
                <>
                  <div><dt>Uhr</dt><dd>{s('brand')} {s('model')}</dd></div>
                  <div><dt>Referenz</dt><dd>{s('reference') || '–'}</dd></div>
                  <div><dt>Baujahr</dt><dd>{r.year ?? 'unbekannt'}</dd></div>
                  <div><dt>Zustand</dt><dd>{CONDITIONS[s('condition') as keyof typeof CONDITIONS] ?? s('condition')} (Selbsteinschätzung)</dd></div>
                  <div><dt>Box</dt><dd>{TRISTATE[s('has_box') as keyof typeof TRISTATE]}</dd></div>
                  <div><dt>Papiere</dt><dd>{TRISTATE[s('has_papers') as keyof typeof TRISTATE]}</dd></div>
                  <div><dt>Service bekannt</dt><dd>{TRISTATE[s('service_known') as keyof typeof TRISTATE]}</dd></div>
                  <div><dt>Besonderheiten</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{s('notes') || '–'}</dd></div>
                  <div><dt>Verkaufswunsch</dt><dd>{SALE_TYPES[s('sale_type') as keyof typeof SALE_TYPES]}</dd></div>
                  <div><dt>Preisvorstellung</dt><dd>{money('price_expectation_eur')}</dd></div>
                  <div><dt>Name</dt><dd>{s('name')}</dd></div>
                  {contact}
                </>
              )}
              {typ === 'suche' && (
                <>
                  <div><dt>Gesucht</dt><dd>{s('brand')} {s('model')}</dd></div>
                  <div><dt>Budget</dt><dd>{money('budget_eur')}</dd></div>
                  <div><dt>Zustand</dt><dd>{CONDITIONS[s('condition_pref') as keyof typeof CONDITIONS] ?? 'Keine Präferenz'}</dd></div>
                  <div><dt>Box/Papiere</dt><dd>{BOX_PAPERS_PREFS[s('box_papers_pref') as keyof typeof BOX_PAPERS_PREFS]}</dd></div>
                  {contact}
                  <div><dt>Bemerkungen</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{s('notes') || '–'}</dd></div>
                </>
              )}
            </dl>
          </section>

          {typ === 'verkauf' && (
            <section className="panel">
              <h2>Bilder des Verkäufers</h2>
              <p className="small muted">Private Uploads. Nur mit Anmeldung abrufbar; jeder Abruf wird protokolliert. Bilder sind kein Echtheitsnachweis.</p>
              <ul className="thumbs">
                {files.map((f) => (
                  <li key={f.id}>
                    <a href={`/admin/dateien/${f.id}`} target="_blank">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/admin/dateien/${f.id}`} alt={FILE_KINDS[f.kind]} loading="lazy" />
                    </a>
                    {FILE_KINDS[f.kind]}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="stack-lg">
          <section className="panel">
            <h2>Bearbeitungsstatus</h2>
            <form action={setRequestStatus} className="inline-form">
              <input type="hidden" name="typ" value={typ} />
              <input type="hidden" name="id" value={Number(r.id)} />
              <div className="field">
                <label htmlFor="status">Status</label>
                <select className="select" id="status" name="status" defaultValue={s('status')}>
                  {Object.entries(cfg.statuses).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
                </select>
              </div>
              <button type="submit" className="btn btn--primary">Speichern</button>
            </form>
            <p className="small muted">Intern. Ändert nichts am öffentlichen Status einer Uhr.</p>
          </section>

          <section className="panel">
            <h2>Interne Notizen</h2>
            <form action={addNote} className="stack">
              <input type="hidden" name="typ" value={typ} />
              <input type="hidden" name="id" value={Number(r.id)} />
              <label className="sr-only" htmlFor="body">Neue Notiz</label>
              <textarea className="textarea" id="body" name="body" rows={3} required placeholder="Zum Beispiel: Rückruf vereinbart für Donnerstag." />
              <div><button type="submit" className="btn btn--small">Notiz speichern</button></div>
            </form>
            {notes.map((n) => (
              <div className="note" key={n.id}>
                <p style={{ whiteSpace: 'pre-wrap' }}>{n.body}</p>
                <time>{formatDateTime(n.created_at)} · {n.email ?? 'gelöschter Nutzer'}</time>
              </div>
            ))}
          </section>

          <section className="panel">
            <h2>Datenschutz</h2>
            <ConfirmDelete action={deleteRequest} hidden={{ typ, id: Number(r.id) }} label="Anfrage löschen" warning="Löscht die Anfrage mit allen Kontaktdaten, Notizen und hochgeladenen Bildern endgültig. Das lässt sich nicht rückgängig machen." />
          </section>
        </div>
      </div>
    </>
  )
}
