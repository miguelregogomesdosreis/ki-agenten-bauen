import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="login">
      <div className="login__box stack" style={{ textAlign: 'center', justifyItems: 'center' }}>
        <p className="eyebrow">Fehler 404</p>
        <h1 className="h1">Diese Seite gibt es nicht.</h1>
        <p className="muted">Vielleicht wurde die Uhr inzwischen aus dem Katalog genommen, oder die Adresse enthält einen Tippfehler.</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          <Link href="/uhren" className="btn btn--primary">Uhren entdecken</Link>
          <Link href="/" className="btn">Zur Startseite</Link>
        </div>
      </div>
    </main>
  )
}
