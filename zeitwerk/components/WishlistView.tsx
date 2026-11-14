'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useWishlist } from '@/lib/wishlist'
import { WatchCard, type CardWatch } from './WatchCard'

export function WishlistView() {
  const { ids } = useWishlist()
  const [state, setState] = useState<{ key: string; watches: CardWatch[]; error: boolean } | null>(null)
  const key = ids.join(',')

  useEffect(() => {
    if (!key) return
    let cancelled = false
    fetch(`/api/merkliste?ids=${key}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Fehler'))))
      .then((data: { watches: CardWatch[] }) => {
        if (!cancelled) setState({ key, watches: data.watches, error: false })
      })
      .catch(() => {
        if (!cancelled) setState({ key, watches: [], error: true })
      })
    return () => {
      cancelled = true
    }
  }, [key])

  if (!key) {
    return (
      <div className="empty">
        <h2 className="h3">Ihre Merkliste ist noch leer.</h2>
        <p className="muted">Tippen Sie bei einer Uhr auf das Lesezeichen, um sie hier wiederzufinden.</p>
        <Link href="/uhren" className="btn btn--primary">Uhren entdecken</Link>
      </div>
    )
  }
  if (!state || state.key !== key) return <p className="muted" role="status">Merkliste wird geladen …</p>
  if (state.error) {
    return (
      <p className="notice notice--error" role="alert">
        <strong>Die Merkliste konnte nicht geladen werden.</strong> Bitte laden Sie die Seite neu.
      </p>
    )
  }
  const order = new Map(ids.map((id, i) => [id, i]))
  const watches = [...state.watches].sort((a, b) => (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0))
  return (
    <div className="stack-lg">
      <p className="muted" role="status">
        {watches.length} {watches.length === 1 ? 'Uhr' : 'Uhren'} gemerkt
        {watches.length < ids.length && ' · Einige gemerkte Uhren sind nicht mehr im Katalog.'}
      </p>
      <ul className="watch-grid">
        {watches.map((w) => (
          <li key={w.id}><WatchCard watch={w} /></li>
        ))}
      </ul>
    </div>
  )
}
