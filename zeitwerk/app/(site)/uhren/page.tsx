import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { FilterForm, SortSelect } from '@/components/FilterForm'
import { WatchCard } from '@/components/WatchCard'
import { toCard } from '@/lib/cards'
import { all } from '@/lib/db'
import { CONDITIONS, MATERIALS, MOVEMENTS, formatPrice, type Material } from '@/lib/domain'
import { filtersToQuery, hasActiveFilters, listBrands, parseFilters, searchWatches, type CatalogFilters } from '@/lib/watches'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

// Strategie gegen Indexierungswildwuchs: Nur /uhren selbst ist indexierbar.
// Jede Filter-, Sortier- oder Folgeseite sendet „noindex, follow“ und zeigt kanonisch auf /uhren.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseFilters(await searchParams)
  const filtered = hasActiveFilters(f) || f.sort !== 'neu' || f.seite > 1
  return {
    title: 'Gebrauchte Luxusuhren entdecken',
    description: 'Aktuelle Auswahl gebrauchter Luxusuhren mit Referenz, Baujahr, Zustand und Lieferumfang. Jede Uhr lässt sich unverbindlich anfragen.',
    alternates: { canonical: '/uhren' },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  }
}

type Chip = { label: string; href: string }

function chips(f: CatalogFilters): Chip[] {
  const out: Chip[] = []
  const add = (label: string, overrides: Partial<CatalogFilters>) =>
    out.push({ label, href: `/uhren${filtersToQuery(f, { ...overrides, seite: 1 })}` })
  if (f.q) add(`Suche: „${f.q}“`, { q: '' })
  for (const m of f.marke) add(m, { marke: f.marke.filter((x) => x !== m) })
  for (const z of f.zustand) add(CONDITIONS[z], { zustand: f.zustand.filter((x) => x !== z) })
  for (const w of f.werk) add(MOVEMENTS[w], { werk: f.werk.filter((x) => x !== w) })
  for (const m of f.material) add(MATERIALS[m], { material: f.material.filter((x) => x !== m) })
  if (f.preisMin != null) add(`ab ${formatPrice(f.preisMin)}`, { preisMin: null })
  if (f.preisMax != null) add(`bis ${formatPrice(f.preisMax)}`, { preisMax: null })
  if (f.dmMin != null) add(`ab ${f.dmMin} mm`, { dmMin: null })
  if (f.dmMax != null) add(`bis ${f.dmMax} mm`, { dmMax: null })
  if (f.jahrMin != null) add(`Baujahr ab ${f.jahrMin}`, { jahrMin: null })
  if (f.jahrMax != null) add(`Baujahr bis ${f.jahrMax}`, { jahrMax: null })
  if (f.box) add('Mit Box', { box: false })
  if (f.papiere) add('Mit Papieren', { papiere: false })
  if (f.verfuegbar) add('Nur verfügbare', { verfuegbar: false })
  return out
}

function Check({ name, value, label, checked, count }: { name: string; value: string; label: string; checked: boolean; count?: number }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} value={value} defaultChecked={checked} />
      <span>{label}</span>
      {count != null && <small>{count}</small>}
    </label>
  )
}

function Range({ legend, nameMin, nameMax, min, max, unit, step }: { legend: string; nameMin: string; nameMax: string; min: number | null; max: number | null; unit: string; step?: number }) {
  return (
    <fieldset className="fieldset">
      <legend className="sr-only">{legend}</legend>
      <div className="range">
        <label>
          Von ({unit})
          <input className="input" type="number" inputMode="numeric" name={nameMin} defaultValue={min ?? ''} min={0} step={step} />
        </label>
        <label>
          Bis ({unit})
          <input className="input" type="number" inputMode="numeric" name={nameMax} defaultValue={max ?? ''} min={0} step={step} />
        </label>
      </div>
    </fieldset>
  )
}

export default async function CatalogPage({ searchParams }: Props) {
  const f = parseFilters(await searchParams)
  const { watches, total, pages } = searchWatches(f)
  const page = Math.min(f.seite, pages)
  const brands = listBrands()
  const materials = all<{ m: Material }>("SELECT DISTINCT case_material AS m FROM watches WHERE status IN ('verfuegbar','reserviert','verkauft') ORDER BY 1").map((r) => r.m)
  const active = chips(f)
  const resetKey = filtersToQuery({ ...f, sort: 'neu', seite: 1 })
  const pageHref = (n: number) => `/uhren${filtersToQuery(f, { seite: n })}`

  return (
    <>
      <Breadcrumbs items={[{ label: 'Uhren' }]} />
      <div className="container page-head">
        <p className="eyebrow">Katalog</p>
        <h1 className="h1">Uhren entdecken</h1>
        <p className="lead">
          Jede Uhr mit Referenz, Baujahr, Zustand und Lieferumfang. Was wir geprüft haben und was vom Verkäufer stammt, steht jeweils dabei.
        </p>
      </div>

      <div className="container catalog">
        <FilterForm resetKey={resetKey} activeCount={active.length}>
          <input type="hidden" name="sort" value={f.sort} />
          <div className="field" style={{ paddingBottom: 18 }}>
            <label htmlFor="q">Suche</label>
            <div className="search-field">
              <input className="input" id="q" name="q" type="search" defaultValue={f.q} placeholder="Marke, Modell oder Referenz" autoComplete="off" maxLength={80} />
              <button type="submit" aria-label="Suchen">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
              </button>
            </div>
          </div>

          <details className="filter-group" open>
            <summary>Verfügbarkeit</summary>
            <div className="filter-group__body">
              <Check name="verfuegbar" value="1" label="Nur verfügbare Uhren" checked={f.verfuegbar} />
            </div>
          </details>
          <details className="filter-group" open>
            <summary>Marke</summary>
            <div className="filter-group__body">
              {brands.map((b) => (
                <Check key={b.brand} name="marke" value={b.brand} label={b.brand} checked={f.marke.includes(b.brand)} count={b.count} />
              ))}
            </div>
          </details>
          <details className="filter-group" open>
            <summary>Preis</summary>
            <div className="filter-group__body">
              <Range legend="Preis" nameMin="preis_min" nameMax="preis_max" min={f.preisMin} max={f.preisMax} unit="€" step={100} />
              <p className="field__hint">Uhren mit „Preis auf Anfrage“ werden bei einem Preisfilter ausgeblendet.</p>
            </div>
          </details>
          <details className="filter-group" open>
            <summary>Zustand</summary>
            <div className="filter-group__body">
              {(Object.keys(CONDITIONS) as (keyof typeof CONDITIONS)[]).map((c) => (
                <Check key={c} name="zustand" value={c} label={CONDITIONS[c]} checked={f.zustand.includes(c)} />
              ))}
            </div>
          </details>
          <details className="filter-group" open={f.werk.length > 0}>
            <summary>Uhrwerk</summary>
            <div className="filter-group__body">
              {(Object.keys(MOVEMENTS) as (keyof typeof MOVEMENTS)[]).map((m) => (
                <Check key={m} name="werk" value={m} label={MOVEMENTS[m]} checked={f.werk.includes(m)} />
              ))}
            </div>
          </details>
          <details className="filter-group" open={f.material.length > 0}>
            <summary>Gehäusematerial</summary>
            <div className="filter-group__body">
              {materials.map((m) => (
                <Check key={m} name="material" value={m} label={MATERIALS[m]} checked={f.material.includes(m)} />
              ))}
            </div>
          </details>
          <details className="filter-group" open={f.dmMin != null || f.dmMax != null}>
            <summary>Durchmesser</summary>
            <div className="filter-group__body">
              <Range legend="Durchmesser" nameMin="dm_min" nameMax="dm_max" min={f.dmMin} max={f.dmMax} unit="mm" />
            </div>
          </details>
          <details className="filter-group" open={f.jahrMin != null || f.jahrMax != null}>
            <summary>Baujahr</summary>
            <div className="filter-group__body">
              <Range legend="Baujahr" nameMin="jahr_min" nameMax="jahr_max" min={f.jahrMin} max={f.jahrMax} unit="Jahr" />
            </div>
          </details>
          <details className="filter-group" open={f.box || f.papiere}>
            <summary>Box und Papiere</summary>
            <div className="filter-group__body">
              <Check name="box" value="1" label="Mit Box" checked={f.box} />
              <Check name="papiere" value="1" label="Mit Papieren" checked={f.papiere} />
            </div>
          </details>
          <div className="btn-row" style={{ paddingTop: 18 }}>
            <button type="submit" className="btn btn--small">Filter anwenden</button>
          </div>
        </FilterForm>

        <section aria-labelledby="ergebnisse">
          <div className="results-bar">
            <h2 id="ergebnisse" className="h3" aria-live="polite">
              {total === 0 ? 'Keine Uhr gefunden' : `${total} ${total === 1 ? 'Uhr' : 'Uhren'}`}
            </h2>
            <SortSelect value={f.sort} />
          </div>

          {active.length > 0 && (
            <ul className="chips" aria-label="Aktive Filter">
              {active.map((c) => (
                <li key={c.label}>
                  <Link className="chip" href={c.href} scroll={false} aria-label={`Filter entfernen: ${c.label}`}>
                    {c.label} <span aria-hidden="true">×</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link className="chip chip--reset" href={`/uhren${f.sort !== 'neu' ? `?sort=${f.sort}` : ''}`} scroll={false}>Alle Filter zurücksetzen</Link>
              </li>
            </ul>
          )}

          {watches.length === 0 ? (
            <div className="empty">
              <h3 className="h3">Zu dieser Auswahl haben wir derzeit keine Uhr.</h3>
              <p className="muted">Lockern Sie einen Filter – oder hinterlegen Sie einen Suchauftrag. Wir melden uns, sobald eine passende Uhr zu uns kommt.</p>
              <div className="btn-row">
                <Link href="/uhren" className="btn" scroll={false}>Filter zurücksetzen</Link>
                <Link href="/suchauftrag" className="btn btn--primary">Suchauftrag anlegen</Link>
              </div>
            </div>
          ) : (
            <ul className="watch-grid">
              {watches.map((w, i) => (
                <li key={w.id}><WatchCard watch={toCard(w)} eager={i < 3} /></li>
              ))}
            </ul>
          )}

          {pages > 1 && (
            <nav aria-label="Seiten">
              <ul className="pagination">
                <li>
                  {page > 1 ? <Link href={pageHref(page - 1)} rel="prev">Zurück</Link> : <span aria-disabled="true">Zurück</span>}
                </li>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <li key={n}>
                    <Link href={pageHref(n)} aria-current={n === page ? 'page' : undefined} aria-label={`Seite ${n}`}>{n}</Link>
                  </li>
                ))}
                <li>
                  {page < pages ? <Link href={pageHref(page + 1)} rel="next">Weiter</Link> : <span aria-disabled="true">Weiter</span>}
                </li>
              </ul>
            </nav>
          )}
        </section>
      </div>
    </>
  )
}
