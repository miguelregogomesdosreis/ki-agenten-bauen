import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ACheck, AField, ASelect, ConfirmDelete, Flash } from '@/components/AdminBits'
import { requireAdmin } from '@/lib/auth'
import { all, get } from '@/lib/db'
import { CONDITIONS, MATERIALS, MOVEMENTS, WATCH_STATUSES, type WatchStatus } from '@/lib/domain'
import { mediaSrc } from '@/lib/storage'
import { addWatchImages, deleteWatch, saveWatch, setWatchStatus, updateWatchImage } from '../../../actions'

export const metadata = { title: 'Uhr bearbeiten' }

type Row = Record<string, string | number | null>
const TRANSITIONS: Record<WatchStatus, { status: WatchStatus; label: string; primary?: boolean }[]> = {
  entwurf: [{ status: 'verfuegbar', label: 'Veröffentlichen', primary: true }, { status: 'archiviert', label: 'Archivieren' }],
  verfuegbar: [{ status: 'reserviert', label: 'Als reserviert markieren' }, { status: 'verkauft', label: 'Als verkauft markieren' }, { status: 'entwurf', label: 'Zurück in Entwurf' }, { status: 'archiviert', label: 'Archivieren' }],
  reserviert: [{ status: 'verfuegbar', label: 'Reservierung aufheben' }, { status: 'verkauft', label: 'Als verkauft markieren' }, { status: 'archiviert', label: 'Archivieren' }],
  verkauft: [{ status: 'verfuegbar', label: 'Wieder verfügbar' }, { status: 'archiviert', label: 'Archivieren' }],
  archiviert: [{ status: 'entwurf', label: 'Zurück in Entwurf' }],
}

export default async function AdminWatch({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin()
  const { id } = await params
  const isNew = id === 'neu'
  const w = isNew ? null : get<Row>('SELECT * FROM watches WHERE id = ?', Number(id) || -1)
  if (!isNew && !w) notFound()
  const images = w ? all<{ id: number; file_base: string; alt: string }>('SELECT id, file_base, alt FROM watch_images WHERE watch_id = ? ORDER BY sort, id', Number(w.id)) : []
  const v = (key: string) => (w ? (w[key] as string | number | null) : null)
  const status = (w?.status ?? 'entwurf') as WatchStatus
  const opts = (o: Record<string, string>) => Object.entries(o) as [string, string][]

  return (
    <>
      <div className="admin__head">
        <div>
          <p className="small"><Link href="/admin/uhren">← Alle Uhren</Link></p>
          <h1>{w ? `${w.brand} ${w.model}` : 'Neue Uhr'}</h1>
        </div>
        {w && <span className={`badge badge--${status}`}>{WATCH_STATUSES[status]}</span>}
      </div>
      <Flash params={await searchParams} />

      <div className="admin-cols">
        <form action={saveWatch} className="panel">
          <h2>Angaben</h2>
          {w && <input type="hidden" name="id" value={Number(w.id)} />}
          <div className="form-grid">
            <AField name="brand" label="Marke" defaultValue={v('brand')} required />
            <AField name="model" label="Modell" defaultValue={v('model')} required />
            <AField name="reference" label="Referenz" defaultValue={v('reference')} />
            <AField name="year" label="Baujahr" type="number" min={1800} max={2100} defaultValue={v('year')} hint="Leer lassen, wenn unbekannt." />
            <ASelect name="condition" label="Zustand" options={opts(CONDITIONS)} defaultValue={v('condition') ?? 'sehr_gut'} />
            <AField name="price_eur" label="Preis in Euro" type="number" min={0} step="1" defaultValue={v('price_eur')} hint="Leer = Preis auf Anfrage." />
            <div className="field field--full"><ACheck name="price_on_request" label="Preis nicht anzeigen („Preis auf Anfrage“)" defaultChecked={Boolean(v('price_on_request')) && v('price_eur') != null} /></div>
            <AField name="condition_notes" label="Zustandsbeschreibung" textarea full defaultValue={v('condition_notes')} hint="Nachvollziehbar in Worten: Wo sind Spuren? Wurde poliert?" />
            <AField name="description" label="Beschreibung" textarea full defaultValue={v('description')} />
            <ASelect name="movement" label="Uhrwerk" options={opts(MOVEMENTS)} defaultValue={v('movement') ?? 'automatik'} />
            <AField name="caliber" label="Kaliber" defaultValue={v('caliber')} />
            <ASelect name="case_material" label="Gehäusematerial" options={opts(MATERIALS)} defaultValue={v('case_material') ?? 'edelstahl'} />
            <AField name="diameter_mm" label="Durchmesser in mm" type="number" step="0.1" min={10} max={70} defaultValue={v('diameter_mm')} />
            <AField name="case_size_label" label="Abweichende Größenangabe" defaultValue={v('case_size_label')} hint="Nur für nicht runde Gehäuse, z. B. 34,8 × 27,4 mm." />
            <AField name="dial" label="Zifferblatt" defaultValue={v('dial')} />
            <AField name="bracelet" label="Band" defaultValue={v('bracelet')} full />
            <div className="field"><ACheck name="has_box" label="Box vorhanden" defaultChecked={Boolean(v('has_box'))} /></div>
            <div className="field"><ACheck name="has_papers" label="Papiere vorhanden" defaultChecked={Boolean(v('has_papers'))} /></div>
            <AField name="delivery_scope" label="Lieferumfang" textarea rows={2} full defaultValue={v('delivery_scope')} />
            <AField name="service_history" label="Servicehistorie" textarea rows={2} full defaultValue={v('service_history')} hint="Mit Herkunft der Angabe, z. B. „laut Verkäufer“ oder „Beleg liegt vor“." />
            <AField name="seller_statements" label="Weitere Angaben des Verkäufers (öffentlich)" textarea rows={2} full defaultValue={v('seller_statements')} />
          </div>

          <h2>Dokumentierte Echtheitsprüfung</h2>
          <p className="small muted">„Echtheit geprüft“ erscheint öffentlich nur, wenn alle drei Felder ausgefüllt sind. Tragen Sie nur ein, was tatsächlich stattgefunden hat. Fotos allein sind kein Nachweis.</p>
          <div className="form-grid">
            <AField name="auth_checked_at" label="Datum der Prüfung" type="date" defaultValue={v('auth_checked_at')} />
            <AField name="auth_checked_by" label="Geprüft durch" defaultValue={v('auth_checked_by')} hint="Name und Funktion, z. B. Uhrmachermeister." />
            <AField name="auth_check_scope" label="Umfang der Prüfung" textarea rows={2} full defaultValue={v('auth_check_scope')} hint="Was genau wurde geprüft? Z. B. Gehäuse geöffnet, Werk und Nummern abgeglichen." />
          </div>

          <h2>Intern — nie öffentlich</h2>
          <div className="form-grid">
            <AField name="serial_number" label="Seriennummer" defaultValue={v('serial_number')} hint="Wird in keiner öffentlichen Ansicht oder Schnittstelle ausgegeben." />
            <div className="field stack">
              <ACheck name="is_featured" label="Auf der Startseite hervorheben" defaultChecked={Boolean(v('is_featured'))} />
              <ACheck name="is_demo" label="Beispielangebot (nicht zum Verkauf, nicht indexierbar)" defaultChecked={Boolean(v('is_demo'))} />
            </div>
            <AField name="internal_notes" label="Interne Notizen" textarea full defaultValue={v('internal_notes')} />
          </div>
          <div><button type="submit" className="btn btn--primary">{w ? 'Speichern' : 'Als Entwurf anlegen'}</button></div>
        </form>

        {w && (
          <div className="stack-lg">
            <section className="panel">
              <h2>Status</h2>
              <p className="small muted">Der öffentliche Status der Uhr. Unabhängig vom Bearbeitungsstand einzelner Anfragen.</p>
              <div className="btn-row">
                {TRANSITIONS[status].map((t) => (
                  <form action={setWatchStatus} key={t.status}>
                    <input type="hidden" name="id" value={Number(w.id)} />
                    <input type="hidden" name="status" value={t.status} />
                    <button type="submit" className={`btn btn--small ${t.primary ? 'btn--primary' : ''}`}>{t.label}</button>
                  </form>
                ))}
              </div>
              {status !== 'entwurf' && status !== 'archiviert' && <p className="small"><Link href={`/uhren/${w.slug}`} target="_blank">Öffentliche Seite ansehen ↗</Link></p>}
            </section>

            <section className="panel">
              <h2>Fotos</h2>
              {images.length === 0 && <p className="small muted">Noch keine Fotos. Ohne Fotos zeigt die Website eine als solche beschriftete Illustration.</p>}
              <ul className="thumbs">
                {images.map((img, i) => (
                  <li key={img.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaSrc(img.file_base, 480)} alt={img.alt} loading="lazy" />
                    <form action={updateWatchImage} className="stack">
                      <input type="hidden" name="imageId" value={img.id} />
                      <label className="sr-only" htmlFor={`alt-${img.id}`}>Bildbeschreibung</label>
                      <input className="input" id={`alt-${img.id}`} name="alt" defaultValue={img.alt} placeholder="Bildbeschreibung" style={{ minHeight: 40, padding: '6px 10px', fontSize: '0.8125rem' }} />
                      <div className="btn-row">
                        <button className="btn btn--small" name="intent" value="alt">Text speichern</button>
                        {i > 0 && <button className="btn btn--small" name="intent" value="titelbild">Titelbild</button>}
                        <button className="btn btn--small btn--danger" name="intent" value="loeschen">Löschen</button>
                      </div>
                    </form>
                  </li>
                ))}
              </ul>
              <form action={addWatchImages} className="stack">
                <input type="hidden" name="id" value={Number(w.id)} />
                <div className="field">
                  <label htmlFor="images">Fotos hinzufügen</label>
                  <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
                  <span className="field__hint">JPEG, PNG oder WebP, je höchstens 8 MB. Nur eigene oder lizenzierte Fotos der tatsächlichen Uhr. Seriennummern vorher unkenntlich machen.</span>
                </div>
                <AField name="alt" label="Bildbeschreibung für alle gewählten Fotos" hint="Kann danach je Foto angepasst werden." />
                <div><button type="submit" className="btn btn--small">Hochladen</button></div>
              </form>
            </section>

            <section className="panel">
              <h2>Löschen</h2>
              <ConfirmDelete action={deleteWatch} hidden={{ id: Number(w.id) }} label="Uhr löschen" warning="Die Uhr und alle Fotos werden endgültig entfernt. Für verkaufte Uhren ist „Archivieren“ meist die bessere Wahl." />
            </section>
          </div>
        )}
      </div>
    </>
  )
}
