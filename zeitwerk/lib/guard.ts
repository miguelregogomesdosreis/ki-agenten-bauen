import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { run } from './db'

// ---------- Rate Limit ----------
// Gleitendes Fenster im Arbeitsspeicher. Reicht für eine einzelne Instanz;
// bei mehreren Instanzen durch einen gemeinsamen Speicher (z. B. Redis) ersetzen.
const store = globalThis as unknown as { __zwBuckets?: Map<string, number[]> }
const buckets: Map<string, number[]> = (store.__zwBuckets ??= new Map<string, number[]>())

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    buckets.set(key, hits)
    return false
  }
  hits.push(now)
  buckets.set(key, hits)
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t > windowMs)) buckets.delete(k)
  }
  return true
}

/** Anonymisierter Schlüssel des Aufrufers. Die IP-Adresse selbst wird nirgends gespeichert. */
export function clientKeyFrom(h: Headers): string {
  let ip = 'direkt'
  if (process.env.TRUST_PROXY === 'true') {
    ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || ip
  }
  const ua = h.get('user-agent') ?? ''
  return createHash('sha256').update(`${ip}|${process.env.TRUST_PROXY === 'true' ? '' : ua}`).digest('hex').slice(0, 24)
}

export async function clientKey(): Promise<string> {
  return clientKeyFrom(await headers())
}

// ---------- Spam-Schutz ----------
// Honeypot-Feld plus Mindestausfüllzeit. Bewusst ohne externen Captcha-Dienst.
export const HONEYPOT_FIELD = 'website'
export const MIN_FILL_MS = 2500

export function looksAutomated(honeypot: unknown, startedAt: unknown): boolean {
  if (typeof honeypot === 'string' && honeypot.trim() !== '') return true
  const started = Number(startedAt)
  if (!Number.isFinite(started) || started <= 0) return true
  const elapsed = Date.now() - started
  return elapsed < MIN_FILL_MS || elapsed > 24 * 3600_000
}

/** Für Route Handler: nur Anfragen von der eigenen Herkunft zulassen (CSRF-Schutz). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

// ---------- Audit ----------
/** Protokolliert Admin-Aktionen. `detail` darf keine Kontaktdaten oder Dokumentinhalte enthalten. */
export function audit(adminId: number | null, action: string, entity = '', entityId: string | number = '', detail = '') {
  run(
    'INSERT INTO audit_events (admin_id, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?)',
    adminId,
    action,
    entity,
    String(entityId),
    detail.slice(0, 300),
  )
}
