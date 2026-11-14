// Vorbereitete Analytics-Schicht. Es ist KEIN externer Dienst angebunden.
//
// Ereignisse landen in einer lokalen Warteschlange (window.__zwEvents) und werden als
// DOM-Event „zw:track“ ausgelöst. Ein späterer Adapter kann dort andocken – aber erst,
// wenn eine geprüfte Einwilligungslösung vorhanden ist (siehe README).
//
// Zugelassen sind nur die unten genannten Ereignisse und Parameter. Alles andere wird
// verworfen, damit keine Namen, E-Mail-Adressen, Telefonnummern oder Dokumentinhalte
// in Events geraten.

export type AnalyticsEvent =
  | 'view_watch'
  | 'use_filter'
  | 'add_to_wishlist'
  | 'start_sell_submission'
  | 'complete_sell_submission'
  | 'submit_watch_inquiry'
  | 'submit_search_request'

const ALLOWED_PARAMS = new Set(['watch_id', 'brand', 'reference', 'filter', 'sale_type', 'file_count', 'has_budget'])

type Params = Record<string, string | number | boolean>

export function track(event: AnalyticsEvent, params: Params = {}) {
  if (typeof window === 'undefined') return
  const clean: Params = {}
  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED_PARAMS.has(key)) continue
    if (typeof value === 'string' && (value.length > 60 || value.includes('@'))) continue
    clean[key] = value
  }
  const entry = { event, params: clean, at: Date.now() }
  const w = window as unknown as { __zwEvents?: (typeof entry)[] }
  ;(w.__zwEvents ??= []).push(entry)
  window.dispatchEvent(new CustomEvent('zw:track', { detail: entry }))
}
