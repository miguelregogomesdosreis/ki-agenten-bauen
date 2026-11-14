'use client'

import { track } from '@/lib/analytics'
import { useWishlist } from '@/lib/wishlist'

export function WishlistButton({ watchId, label, inline = false }: { watchId: number; label: string; inline?: boolean }) {
  const { has, toggle } = useWishlist()
  const active = has(watchId)
  return (
    <button
      type="button"
      className={inline ? 'wish-btn wish-btn--inline' : 'wish-btn'}
      aria-pressed={active}
      aria-label={inline ? undefined : `${label} ${active ? 'von der Merkliste entfernen' : 'merken'}`}
      onClick={() => {
        if (toggle(watchId)) track('add_to_wishlist', { watch_id: watchId })
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3.5h12v17l-6-4.2-6 4.2z" />
      </svg>
      {inline && <span>{active ? 'Gemerkt' : 'Merken'}</span>}
    </button>
  )
}
