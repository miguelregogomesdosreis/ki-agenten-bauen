import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Flash } from '@/components/AdminBits'
import { adminExists, getAdmin } from '@/lib/auth'
import { getSettings } from '@/lib/settings'
import { login } from '../actions'

export const metadata: Metadata = { title: 'Anmeldung', robots: { index: false, follow: false } }

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await getAdmin()) redirect('/admin')
  const s = getSettings()
  const hasAdmin = adminExists()
  return (
    <main className="login">
      <div className="login__box">
        <div className="wordmark">
          <span className="wordmark__name">{s.brand_name}</span>
          <span className="wordmark__suffix">Verwaltung</span>
        </div>
        <h1 className="h2">Anmelden</h1>
        <Flash params={await searchParams} />
        {hasAdmin ? (
          <form action={login} className="form">
            <div className="field">
              <label htmlFor="email">E-Mail</label>
              <input className="input" id="email" name="email" type="email" autoComplete="username" required />
            </div>
            <div className="field">
              <label htmlFor="password">Passwort</label>
              <input className="input" id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
            <button type="submit" className="btn btn--primary">Anmelden</button>
          </form>
        ) : (
          <p className="notice notice--draft">
            <strong>Noch kein Administrator eingerichtet</strong>
            Setzen Sie ADMIN_EMAIL und ADMIN_PASSWORD (mindestens 12 Zeichen) in der Umgebung und starten Sie die Anwendung neu, oder führen Sie „npm run admin:create“ aus.
          </p>
        )}
      </div>
    </main>
  )
}
