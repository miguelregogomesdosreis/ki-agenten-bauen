import { all, get } from './db'
import {
  CONDITIONS, MATERIALS, MOVEMENTS, PUBLIC_STATUSES,
  type Condition, type Material, type Movement, type WatchStatus,
} from './domain'

export type IllustrationSpec = {
  shape?: 'round' | 'rect'
  metal?: 'steel' | 'titanium' | 'gold' | 'twotone'
  dial?: string
  bezel?: 'dive' | 'tachy' | 'fluted' | 'smooth' | 'thin'
  bezelColor?: string
  accent?: string
  markers?: 'dots' | 'batons' | 'arabic' | 'roman'
  hands?: 'mercedes' | 'baton' | 'snowflake' | 'dauphine' | 'stick' | 'leaf' | 'sword'
  handColor?: string
  secondsColor?: string
  subdials?: 'tri' | 'vertical' | 'small' | 'reserve'
  date?: boolean
  strap?: 'bracelet' | 'leather'
  strapColor?: string
  lume?: string
  dark?: boolean
}

export type WatchImage = { id: number; fileBase: string; alt: string; width: number; height: number }

/** Öffentliche Sicht auf eine Uhr. Enthält bewusst weder Seriennummer noch interne Notizen. */
export type PublicWatch = {
  id: number
  slug: string
  brand: string
  model: string
  reference: string
  year: number | null
  condition: Condition
  conditionNotes: string
  priceEur: number | null
  priceOnRequest: boolean
  status: WatchStatus
  diameterMm: number | null
  caseSizeLabel: string
  movement: Movement
  caliber: string
  caseMaterial: Material
  dial: string
  bracelet: string
  hasBox: boolean
  hasPapers: boolean
  deliveryScope: string
  serviceHistory: string
  description: string
  sellerStatements: string
  authCheck: { date: string; by: string; scope: string } | null
  isDemo: boolean
  illustration: IllustrationSpec | null
  publishedAt: string | null
  updatedAt: string
  images: WatchImage[]
}

const PUBLIC_COLUMNS = `id, slug, brand, model, reference, year, condition, condition_notes, price_eur, price_on_request,
  status, diameter_mm, case_size_label, movement, caliber, case_material, dial, bracelet, has_box, has_papers,
  delivery_scope, service_history, description, seller_statements, auth_checked_at, auth_checked_by, auth_check_scope,
  is_demo, illustration, published_at, updated_at`

type WatchRow = Record<string, string | number | null>

function parseIllustration(raw: unknown): IllustrationSpec | null {
  if (typeof raw !== 'string' || !raw) return null
  try {
    return JSON.parse(raw) as IllustrationSpec
  } catch {
    return null
  }
}

function toPublic(r: WatchRow, images: WatchImage[]): PublicWatch {
  // „Echtheit geprüft“ gibt es nur mit Datum, Prüfer und dokumentiertem Umfang.
  const complete = r.auth_checked_at && String(r.auth_checked_by).trim() && String(r.auth_check_scope).trim()
  return {
    id: Number(r.id),
    slug: String(r.slug),
    brand: String(r.brand),
    model: String(r.model),
    reference: String(r.reference),
    year: r.year == null ? null : Number(r.year),
    condition: r.condition as Condition,
    conditionNotes: String(r.condition_notes),
    priceEur: r.price_on_request || r.price_eur == null ? null : Number(r.price_eur),
    priceOnRequest: Boolean(r.price_on_request) || r.price_eur == null,
    status: r.status as WatchStatus,
    diameterMm: r.diameter_mm == null ? null : Number(r.diameter_mm),
    caseSizeLabel: String(r.case_size_label),
    movement: r.movement as Movement,
    caliber: String(r.caliber),
    caseMaterial: r.case_material as Material,
    dial: String(r.dial),
    bracelet: String(r.bracelet),
    hasBox: Boolean(r.has_box),
    hasPapers: Boolean(r.has_papers),
    deliveryScope: String(r.delivery_scope),
    serviceHistory: String(r.service_history),
    description: String(r.description),
    sellerStatements: String(r.seller_statements),
    authCheck: complete
      ? { date: String(r.auth_checked_at), by: String(r.auth_checked_by), scope: String(r.auth_check_scope) }
      : null,
    isDemo: Boolean(r.is_demo),
    illustration: parseIllustration(r.illustration),
    publishedAt: r.published_at == null ? null : String(r.published_at),
    updatedAt: String(r.updated_at),
    images,
  }
}

function imagesFor(ids: number[]): Map<number, WatchImage[]> {
  const map = new Map<number, WatchImage[]>()
  if (ids.length === 0) return map
  const rows = all<{ id: number; watch_id: number; file_base: string; alt: string; width: number; height: number }>(
    `SELECT id, watch_id, file_base, alt, width, height FROM watch_images
     WHERE watch_id IN (${ids.map(() => '?').join(',')}) ORDER BY sort, id`,
    ...ids,
  )
  for (const r of rows) {
    const list = map.get(r.watch_id) ?? []
    list.push({ id: r.id, fileBase: r.file_base, alt: r.alt, width: r.width, height: r.height })
    map.set(r.watch_id, list)
  }
  return map
}

function hydrate(rows: WatchRow[]): PublicWatch[] {
  const imgs = imagesFor(rows.map((r) => Number(r.id)))
  return rows.map((r) => toPublic(r, imgs.get(Number(r.id)) ?? []))
}

const PUBLIC_WHERE = `status IN (${PUBLIC_STATUSES.map((s) => `'${s}'`).join(',')})`

// ---------- Katalogfilter ----------

export type CatalogFilters = {
  q: string
  marke: string[]
  zustand: Condition[]
  werk: Movement[]
  material: Material[]
  preisMin: number | null
  preisMax: number | null
  dmMin: number | null
  dmMax: number | null
  jahrMin: number | null
  jahrMax: number | null
  box: boolean
  papiere: boolean
  verfuegbar: boolean
  sort: 'neu' | 'preis_auf' | 'preis_ab'
  seite: number
}

type RawParams = Record<string, string | string[] | undefined>

function list(v: string | string[] | undefined): string[] {
  if (v == null) return []
  return (Array.isArray(v) ? v : [v]).flatMap((s) => s.split(',')).map((s) => s.trim()).filter(Boolean).slice(0, 30)
}
function first(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? ''
}
function num(v: string | string[] | undefined, min: number, max: number): number | null {
  const raw = first(v).replace(',', '.').trim()
  if (!raw) return null
  const n = Number(raw)
  if (!Number.isFinite(n) || n < min || n > max) return null
  return n
}

/** Liest Filter aus der URL. Unbekannte oder ungültige Werte werden verworfen, nie durchgereicht. */
export function parseFilters(params: RawParams): CatalogFilters {
  const sort = first(params.sort)
  return {
    q: first(params.q).trim().slice(0, 80),
    marke: list(params.marke),
    zustand: list(params.zustand).filter((v): v is Condition => v in CONDITIONS),
    werk: list(params.werk).filter((v): v is Movement => v in MOVEMENTS),
    material: list(params.material).filter((v): v is Material => v in MATERIALS),
    preisMin: num(params.preis_min, 0, 10_000_000),
    preisMax: num(params.preis_max, 0, 10_000_000),
    dmMin: num(params.dm_min, 10, 70),
    dmMax: num(params.dm_max, 10, 70),
    jahrMin: num(params.jahr_min, 1800, 2100),
    jahrMax: num(params.jahr_max, 1800, 2100),
    box: first(params.box) === '1',
    papiere: first(params.papiere) === '1',
    verfuegbar: first(params.verfuegbar) === '1',
    sort: sort === 'preis_auf' || sort === 'preis_ab' ? sort : 'neu',
    seite: Math.max(1, Math.floor(num(params.seite, 1, 10_000) ?? 1)),
  }
}

/** Serialisiert Filter zurück in eine teilbare URL-Query. */
export function filtersToQuery(f: CatalogFilters, overrides: Partial<CatalogFilters> = {}): string {
  const v = { ...f, ...overrides }
  const p = new URLSearchParams()
  if (v.q) p.set('q', v.q)
  for (const m of v.marke) p.append('marke', m)
  for (const z of v.zustand) p.append('zustand', z)
  for (const w of v.werk) p.append('werk', w)
  for (const m of v.material) p.append('material', m)
  if (v.preisMin != null) p.set('preis_min', String(v.preisMin))
  if (v.preisMax != null) p.set('preis_max', String(v.preisMax))
  if (v.dmMin != null) p.set('dm_min', String(v.dmMin))
  if (v.dmMax != null) p.set('dm_max', String(v.dmMax))
  if (v.jahrMin != null) p.set('jahr_min', String(v.jahrMin))
  if (v.jahrMax != null) p.set('jahr_max', String(v.jahrMax))
  if (v.box) p.set('box', '1')
  if (v.papiere) p.set('papiere', '1')
  if (v.verfuegbar) p.set('verfuegbar', '1')
  if (v.sort !== 'neu') p.set('sort', v.sort)
  if (v.seite > 1) p.set('seite', String(v.seite))
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function hasActiveFilters(f: CatalogFilters): boolean {
  return filtersToQuery({ ...f, sort: 'neu', seite: 1 }) !== ''
}

export const PAGE_SIZE = 12

export function searchWatches(f: CatalogFilters): { watches: PublicWatch[]; total: number; pages: number } {
  const where: string[] = [PUBLIC_WHERE]
  const params: (string | number)[] = []

  // Volltextsuche: jedes Wort muss in Marke, Modell oder Referenz vorkommen.
  for (const token of f.q.split(/\s+/).filter(Boolean).slice(0, 6)) {
    where.push("(brand LIKE ? ESCAPE '\\' OR model LIKE ? ESCAPE '\\' OR reference LIKE ? ESCAPE '\\')")
    const like = `%${token.replace(/[\\%_]/g, '\\$&')}%`
    params.push(like, like, like)
  }
  const inList = (column: string, values: string[]) => {
    if (values.length === 0) return
    where.push(`${column} IN (${values.map(() => '?').join(',')})`)
    params.push(...values)
  }
  inList('brand', f.marke)
  inList('condition', f.zustand)
  inList('movement', f.werk)
  inList('case_material', f.material)
  if (f.preisMin != null) { where.push('price_on_request = 0 AND price_eur >= ?'); params.push(f.preisMin) }
  if (f.preisMax != null) { where.push('price_on_request = 0 AND price_eur <= ?'); params.push(f.preisMax) }
  if (f.dmMin != null) { where.push('diameter_mm >= ?'); params.push(f.dmMin) }
  if (f.dmMax != null) { where.push('diameter_mm <= ?'); params.push(f.dmMax) }
  if (f.jahrMin != null) { where.push('year >= ?'); params.push(f.jahrMin) }
  if (f.jahrMax != null) { where.push('year <= ?'); params.push(f.jahrMax) }
  if (f.box) where.push('has_box = 1')
  if (f.papiere) where.push('has_papers = 1')
  if (f.verfuegbar) where.push("status = 'verfuegbar'")

  const order =
    f.sort === 'preis_auf'
      ? 'price_on_request ASC, price_eur ASC, published_at DESC'
      : f.sort === 'preis_ab'
        ? 'price_on_request ASC, price_eur DESC, published_at DESC'
        : 'published_at DESC, id DESC'

  const whereSql = where.join(' AND ')
  const total = Number(get<{ n: number }>(`SELECT COUNT(*) AS n FROM watches WHERE ${whereSql}`, ...params)?.n ?? 0)
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(f.seite, pages)
  const rows = all<WatchRow>(
    `SELECT ${PUBLIC_COLUMNS} FROM watches WHERE ${whereSql} ORDER BY ${order} LIMIT ? OFFSET ?`,
    ...params,
    PAGE_SIZE,
    (page - 1) * PAGE_SIZE,
  )
  return { watches: hydrate(rows), total, pages }
}

export function listBrands(): { brand: string; count: number }[] {
  return all<{ brand: string; count: number }>(
    `SELECT brand, COUNT(*) AS count FROM watches WHERE ${PUBLIC_WHERE} GROUP BY brand ORDER BY brand COLLATE NOCASE`,
  )
}

export function getPublicWatchBySlug(slug: string): PublicWatch | null {
  const row = get<WatchRow>(`SELECT ${PUBLIC_COLUMNS} FROM watches WHERE slug = ? AND ${PUBLIC_WHERE}`, slug)
  return row ? hydrate([row])[0]! : null
}

export function getPublicWatchesByIds(ids: number[]): PublicWatch[] {
  const clean = [...new Set(ids.filter((n) => Number.isInteger(n) && n > 0))].slice(0, 60)
  if (clean.length === 0) return []
  const rows = all<WatchRow>(
    `SELECT ${PUBLIC_COLUMNS} FROM watches WHERE id IN (${clean.map(() => '?').join(',')}) AND ${PUBLIC_WHERE}`,
    ...clean,
  )
  return hydrate(rows)
}

export function getFeaturedWatches(limit = 4): PublicWatch[] {
  const rows = all<WatchRow>(
    `SELECT ${PUBLIC_COLUMNS} FROM watches WHERE status IN ('verfuegbar', 'reserviert')
     ORDER BY is_featured DESC, published_at DESC LIMIT ?`,
    limit,
  )
  return hydrate(rows)
}

export function getRelatedWatches(watch: PublicWatch, limit = 3): PublicWatch[] {
  const rows = all<WatchRow>(
    `SELECT ${PUBLIC_COLUMNS} FROM watches WHERE id != ? AND status IN ('verfuegbar', 'reserviert')
     ORDER BY (brand = ?) DESC, (movement = ?) DESC, ABS(COALESCE(price_eur, 0) - ?) ASC LIMIT ?`,
    watch.id,
    watch.brand,
    watch.movement,
    watch.priceEur ?? 0,
    limit,
  )
  return hydrate(rows)
}

export function getWatchesByBrands(brands: string[], limit = 3): PublicWatch[] {
  if (brands.length === 0) return []
  const rows = all<WatchRow>(
    `SELECT ${PUBLIC_COLUMNS} FROM watches WHERE status IN ('verfuegbar', 'reserviert')
     AND brand IN (${brands.map(() => '?').join(',')}) ORDER BY published_at DESC LIMIT ?`,
    ...brands,
    limit,
  )
  return hydrate(rows)
}

/** Nur echte, veröffentlichte Angebote – Beispieldaten gehören in keine Sitemap. */
export function listSitemapWatches(): { slug: string; updatedAt: string }[] {
  return all<{ slug: string; updated_at: string }>(
    `SELECT slug, updated_at FROM watches WHERE is_demo = 0 AND status IN ('verfuegbar', 'reserviert')`,
  ).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }))
}

export function watchTitle(w: Pick<PublicWatch, 'brand' | 'model' | 'reference'>): string {
  return [w.brand, w.model, w.reference && `Ref. ${w.reference}`].filter(Boolean).join(' ')
}
