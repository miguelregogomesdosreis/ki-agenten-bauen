'use client'

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="login">
      <div className="login__box stack" style={{ textAlign: 'center', justifyItems: 'center' }} role="alert">
        <p className="eyebrow">Fehler</p>
        <h1 className="h1">Das hat nicht funktioniert.</h1>
        <p className="muted">Die Seite konnte nicht geladen werden. Es wurden keine Daten übermittelt.</p>
        <button type="button" className="btn btn--primary" onClick={() => reset()}>Erneut versuchen</button>
      </div>
    </main>
  )
}
