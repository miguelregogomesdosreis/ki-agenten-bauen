import { cache } from 'react'
import { all, run } from './db'

export const SETTING_KEYS = [
  'brand_name',
  'brand_suffix',
  'contact_email',
  'contact_phone',
  'company_name',
  'company_address',
  'company_representative',
  'company_register',
  'company_vat_id',
  'ankauf_enabled',
  'commission_terms',
  'logistics_terms',
  'response_note',
] as const
export type SettingKey = (typeof SETTING_KEYS)[number]
export type Settings = Record<SettingKey, string>

/** Einstellungen, einmal pro Request gelesen. */
export const getSettings = cache((): Settings => {
  const rows = all<{ key: string; value: string }>('SELECT key, value FROM settings')
  const map = new Map(rows.map((r) => [r.key, r.value]))
  const out = {} as Settings
  for (const key of SETTING_KEYS) out[key] = map.get(key) ?? ''
  if (!out.brand_name) out.brand_name = 'ZEITWERK'
  return out
})

export function saveSettings(values: Partial<Settings>) {
  for (const key of SETTING_KEYS) {
    const value = values[key]
    if (value === undefined) continue
    run(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')",
      key,
      value,
    )
  }
}

export function siteUrl(): string {
  return (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
}

export function isIndexable(): boolean {
  return process.env.SITE_INDEXABLE === 'true'
}

export function fullBrand(s: Settings): string {
  return s.brand_suffix ? `${s.brand_name} — ${s.brand_suffix}` : s.brand_name
}
