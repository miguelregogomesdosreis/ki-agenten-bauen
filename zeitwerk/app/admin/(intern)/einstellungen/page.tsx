import { ACheck, AField, Flash } from '@/components/AdminBits'
import { requireFullAdmin } from '@/lib/auth'
import { getSettings } from '@/lib/settings'
import { saveSettingsAction } from '../../actions'

export const metadata = { title: 'Einstellungen' }

export default async function AdminSettings({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireFullAdmin()
  const s = getSettings()
  return (
    <>
      <div className="admin__head"><h1>Einstellungen</h1></div>
      <Flash params={await searchParams} />
      <form action={saveSettingsAction} className="stack-lg">
        <section className="panel">
          <h2>Marke</h2>
          <p className="small muted">Der Name ist ein Arbeitsname und markenrechtlich nicht geprüft. Er wird überall auf der Website aus dieser Einstellung gelesen.</p>
          <div className="form-grid">
            <AField name="brand_name" label="Markenname" defaultValue={s.brand_name} required />
            <AField name="brand_suffix" label="Zusatz" defaultValue={s.brand_suffix} />
          </div>
        </section>
        <section className="panel">
          <h2>Kontakt und Unternehmen</h2>
          <p className="small muted">Leere Felder erscheinen auf Kontaktseite, Impressum und Datenschutz als deutlich markierte fehlende Angabe.</p>
          <div className="form-grid">
            <AField name="contact_email" label="E-Mail" type="email" defaultValue={s.contact_email} />
            <AField name="contact_phone" label="Telefon" defaultValue={s.contact_phone} />
            <AField name="company_name" label="Unternehmen mit Rechtsform" defaultValue={s.company_name} />
            <AField name="company_representative" label="Vertretungsberechtigte Person" defaultValue={s.company_representative} />
            <AField name="company_address" label="Anschrift" textarea rows={3} defaultValue={s.company_address} />
            <div className="stack">
              <AField name="company_register" label="Registergericht und -nummer" defaultValue={s.company_register} />
              <AField name="company_vat_id" label="USt-IdNr." defaultValue={s.company_vat_id} />
            </div>
          </div>
        </section>
        <section className="panel">
          <h2>Geschäftsoptionen</h2>
          <ACheck name="ankauf_enabled" label="Direkten Ankauf anbieten (zeigt „Ankaufsangebot“ im Verkaufsformular)" defaultChecked={s.ankauf_enabled === '1'} />
          <div className="form-grid">
            <AField name="commission_terms" label="Text: Wann Konditionen vereinbart werden" textarea rows={3} full defaultValue={s.commission_terms} hint="Nur eintragen, was tatsächlich gilt. Ein fester Provisionssatz gehört erst hierher, wenn er verbindlich ist." />
            <AField name="logistics_terms" label="Text: Transport, Verwahrung, Versicherung" textarea rows={3} full defaultValue={s.logistics_terms} hint="Keine Versicherungszusage nennen, die nicht vertraglich besteht." />
            <AField name="response_note" label="Hinweis zur Rückmeldung" full defaultValue={s.response_note} hint="Erscheint nach dem Absenden von Formularen. Nur eine Frist nennen, die Sie einhalten." />
          </div>
        </section>
        <div><button type="submit" className="btn btn--primary">Einstellungen speichern</button></div>
      </form>
    </>
  )
}
