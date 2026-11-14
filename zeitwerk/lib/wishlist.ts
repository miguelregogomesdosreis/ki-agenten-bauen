'use client'

import { useSyncExternalStore } from 'react'

// Merkliste ohne Registrierung: nur IDs, nur im Browser (localStorage).
const KEY = 'zw_merkliste'
const EVENT = 'zw:merkliste'
const EMPTY: number[] = []
let cache: { raw: string | null; ids: number[] } = { raw: null, ids: EMPTY }

function read(): number[] {
  let raw: string | null = null
  try {
    raw = window.localStorage.getItem(KEY)
  } catch {
    return EMPTY
  }
  if (raw === cache.raw) return cache.ids
  let ids: number[] = EMPTY
  try {
    const parsed: unknown = JSON.parse(raw ?? '[]')
    if (Array.isArray(parsed)) ids = parsed.filter((n): n is number => Number.isInteger(n) && n > 0).slice(0, 60)
  } catch {
    ids = EMPTY
  }
  cache = { raw, ids }
  return ids
}

function write(ids: number[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // Speicher nicht verfügbar (z. B. privater Modus): Merkliste bleibt leer.
  }
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb)
  window.addEventListener('storage', cb)
  return () => {
    window.removeEventListener(EVENT, cb)
    window.removeEventListener('storage', cb)
  }
}

export function useWishlist() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY)
  return {
    ids,
    has: (id: number) => ids.includes(id),
    toggle: (id: number): boolean => {
      const current = read()
      const next = current.includes(id) ? current.filter((n) => n !== id) : [...current, id]
      write(next)
      return next.includes(id)
    },
    remove: (id: number) => write(read().filter((n) => n !== id)),
  }
}
