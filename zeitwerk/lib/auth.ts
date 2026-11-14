import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { verifyPassword } from '@/db/core.mjs'
import { get, run } from './db'

const COOKIE = 'zw_admin'
const SESSION_HOURS = 8

export type AdminUser = { id: number; email: string; name: string; role: 'admin' | 'redaktion' }

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function cookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === 'false') return false
  return process.env.NODE_ENV === 'production'
}

export function adminExists(): boolean {
  return Number(get<{ n: number }>('SELECT COUNT(*) AS n FROM admin_users')?.n ?? 0) > 0
}

/** Prüft Zugangsdaten. Gibt bei Erfolg den Nutzer zurück, sonst null – ohne Hinweis, was falsch war. */
export function checkCredentials(email: string, password: string): AdminUser | null {
  const row = get<{ id: number; email: string; name: string; role: AdminUser['role']; password_hash: string }>(
    'SELECT id, email, name, role, password_hash FROM admin_users WHERE email = ?',
    email,
  )
  // Auch bei unbekannter E-Mail einen Hash rechnen, damit die Antwortzeit nichts verrät.
  const hash = row?.password_hash ?? 'scrypt$AAAAAAAAAAAAAAAAAAAAAA$' + 'A'.repeat(86)
  const ok = verifyPassword(password, hash)
  if (!row || !ok) return null
  return { id: row.id, email: row.email, name: row.name, role: row.role }
}

export async function createSession(adminId: number) {
  const token = randomBytes(32).toString('base64url')
  const expires = new Date(Date.now() + SESSION_HOURS * 3600_000)
  run("DELETE FROM sessions WHERE expires_at < datetime('now')")
  run('INSERT INTO sessions (token_hash, admin_id, expires_at) VALUES (?, ?, ?)', hashToken(token), adminId, expires.toISOString())
  const jar = await cookies()
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: cookieSecure(),
    path: '/',
    expires,
  })
}

export async function destroySession() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (token) run('DELETE FROM sessions WHERE token_hash = ?', hashToken(token))
  jar.delete(COOKIE)
}

/** Aktueller Administrator oder null. Wird serverseitig bei jedem Zugriff geprüft. */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (!token) return null
  const row = get<AdminUser & { expires_at: string }>(
    `SELECT u.id, u.email, u.name, u.role, s.expires_at FROM sessions s
     JOIN admin_users u ON u.id = s.admin_id WHERE s.token_hash = ?`,
    hashToken(token),
  )
  if (!row || new Date(row.expires_at).getTime() < Date.now()) return null
  return { id: row.id, email: row.email, name: row.name, role: row.role }
})

/** Für Seiten und Server Actions im Adminbereich. Leitet ohne gültige Sitzung zur Anmeldung um. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  return admin
}

/** Nur die Rolle „admin“ darf Einstellungen ändern und personenbezogene Daten löschen. */
export async function requireFullAdmin(): Promise<AdminUser> {
  const admin = await requireAdmin()
  if (admin.role !== 'admin') redirect('/admin?fehler=rechte')
  return admin
}
