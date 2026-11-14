import { requireFullAdmin } from '@/lib/auth'
import { all } from '@/lib/db'
import { formatDateTime } from '@/lib/domain'

export const metadata = { title: 'Protokoll' }

export default async function AdminLog() {
  await requireFullAdmin()
  const events = all<{ id: number; action: string; entity: string; entity_id: string; detail: string; created_at: string; email: string | null }>(
    'SELECT e.id, e.action, e.entity, e.entity_id, e.detail, e.created_at, u.email FROM audit_events e LEFT JOIN admin_users u ON u.id = e.admin_id ORDER BY e.id DESC LIMIT 150',
  )
  const outbox = all<{ id: number; template: string; subject: string; entity: string; entity_id: number; created_at: string }>(
    'SELECT id, template, subject, entity, entity_id, created_at FROM outbox ORDER BY id DESC LIMIT 50',
  )
  return (
    <>
      <div className="admin__head"><h1>Protokoll</h1></div>
      <section className="panel">
        <h2>Postausgang (Demo-Adapter)</h2>
        <p className="notice notice--demo small">
          <strong>Diese Benachrichtigungen wurden nicht versendet.</strong>
          Es ist kein E-Mail-Dienst angebunden. Die Einträge zeigen nur, wann eine Benachrichtigung ausgelöst worden wäre.
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Zeitpunkt</th><th>Betreff</th><th>Vorgang</th><th>Zustellung</th></tr></thead>
            <tbody>
              {outbox.map((o) => (
                <tr key={o.id}><td>{formatDateTime(o.created_at)}</td><td>{o.subject}</td><td>{o.entity} #{o.entity_id}</td><td><span className="tag tag--warn">Nicht versendet</span></td></tr>
              ))}
              {outbox.length === 0 && <tr><td colSpan={4} className="muted">Keine Einträge.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Aktivitäten</h2>
        <p className="small muted">Enthält keine Kontaktdaten und keine Dokumentinhalte.</p>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Zeitpunkt</th><th>Aktion</th><th>Objekt</th><th>Detail</th><th>Nutzer</th></tr></thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}><td>{formatDateTime(e.created_at)}</td><td>{e.action}</td><td>{e.entity} {e.entity_id && `#${e.entity_id}`}</td><td>{e.detail}</td><td>{e.email ?? '–'}</td></tr>
              ))}
              {events.length === 0 && <tr><td colSpan={5} className="muted">Keine Einträge.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
