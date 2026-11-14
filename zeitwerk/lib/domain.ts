// Fachliche Wertebereiche und ihre deutschen Bezeichnungen.
// Client- und serverseitig nutzbar (keine Node-Abhängigkeiten).

export const CONDITIONS = {
  ungetragen: 'Ungetragen',
  sehr_gut: 'Sehr gut',
  gut: 'Gut',
  getragen: 'Deutlich getragen',
} as const
export type Condition = keyof typeof CONDITIONS

export const CONDITION_HINTS: Record<Condition, string> = {
  ungetragen: 'Keine Tragespuren erkennbar.',
  sehr_gut: 'Wenige, feine Tragespuren.',
  gut: 'Sichtbare Tragespuren, die dem Alter entsprechen.',
  getragen: 'Deutliche Spuren; eine Aufarbeitung kann sinnvoll sein.',
}

export const MOVEMENTS = {
  automatik: 'Automatik',
  handaufzug: 'Handaufzug',
  quarz: 'Quarz',
  spring_drive: 'Spring Drive',
} as const
export type Movement = keyof typeof MOVEMENTS

export const MATERIALS = {
  edelstahl: 'Edelstahl',
  titan: 'Titan',
  gelbgold: 'Gelbgold',
  rotgold: 'Rotgold',
  weissgold: 'Weißgold',
  stahl_gold: 'Stahl/Gold',
  platin: 'Platin',
  keramik: 'Keramik',
} as const
export type Material = keyof typeof MATERIALS

export const WATCH_STATUSES = {
  entwurf: 'Entwurf',
  verfuegbar: 'Verfügbar',
  reserviert: 'Reserviert',
  verkauft: 'Verkauft',
  archiviert: 'Archiviert',
} as const
export type WatchStatus = keyof typeof WATCH_STATUSES
export const PUBLIC_STATUSES: WatchStatus[] = ['verfuegbar', 'reserviert', 'verkauft']

export const INQUIRY_STATUSES = {
  neu: 'Neu',
  in_bearbeitung: 'In Bearbeitung',
  beantwortet: 'Beantwortet',
  abgeschlossen: 'Abgeschlossen',
} as const

export const SELL_STATUSES = {
  neu: 'Neu',
  in_pruefung: 'In Prüfung',
  rueckfrage: 'Rückfrage offen',
  angebot: 'Vorschlag unterbreitet',
  vereinbart: 'Vereinbart',
  abgelehnt: 'Abgelehnt',
  abgeschlossen: 'Abgeschlossen',
} as const

export const SEARCH_STATUSES = {
  neu: 'Neu',
  aktiv: 'Aktiv',
  pausiert: 'Pausiert',
  abgeschlossen: 'Abgeschlossen',
} as const

export const SALE_TYPES = {
  kommission: 'Kommissionsverkauf',
  ankauf: 'Ankaufsangebot',
  unentschlossen: 'Noch unentschlossen',
} as const

export const TRISTATE = { ja: 'Ja', nein: 'Nein', unbekannt: 'Weiß ich nicht' } as const
export type Tristate = keyof typeof TRISTATE

export const BOX_PAPERS_PREFS = {
  egal: 'Keine Präferenz',
  erwuenscht: 'Erwünscht',
  erforderlich: 'Erforderlich',
} as const

export const FILE_KINDS = {
  vorderseite: 'Vorderseite',
  rueckseite: 'Rückseite',
  armband: 'Armband und Schließe',
  zubehoer: 'Zubehör',
} as const
export type FileKind = keyof typeof FILE_KINDS

export const UPLOAD_MAX_BYTES = 8 * 1024 * 1024
export const UPLOAD_MAX_FILES = 8
export const UPLOAD_ACCEPT = 'image/jpeg,image/png,image/webp'

export function formatPrice(eur: number): string {
  return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(eur)
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '–'
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return '–'
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(d)
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '–'
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return '–'
  return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(d)
}

export function formatDiameter(mm: number | null, label?: string): string {
  if (label) return label
  if (mm == null) return '–'
  return `${String(mm).replace('.', ',')} mm`
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
}
