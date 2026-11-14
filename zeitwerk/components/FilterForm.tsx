'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { track } from '@/lib/analytics'

// Merkt sich über das Neuaufbauen der Filterfelder hinweg, welches Feld zuletzt bedient wurde.
let lastFocus: { name: string; value: string } | null = null

/**
 * Filterformular als normales GET-Formular (funktioniert ohne JavaScript).
 * Mit JavaScript wird bei jeder Änderung die URL aktualisiert – Filter bleiben teilbar.
 */
export function FilterForm({ children, resetKey, activeCount }: { children: ReactNode; resetKey: string; activeCount: number }) {
  const router = useRouter()
  const form = useRef<HTMLFormElement>(null)
  const [open, setOpen] = useState(false)

  const apply = (changed?: HTMLElement) => {
    if (!form.current) return
    const params = new URLSearchParams()
    for (const [key, value] of new FormData(form.current).entries()) {
      if (typeof value !== 'string' || value.trim() === '') continue
      if (key === 'sort' && value === 'neu') continue
      params.append(key, value.trim())
    }
    if (changed instanceof HTMLInputElement || changed instanceof HTMLSelectElement) {
      lastFocus = { name: changed.name, value: changed.type === 'checkbox' ? changed.value : '' }
      track('use_filter', { filter: changed.name })
    }
    const query = params.toString()
    router.replace(query ? `/uhren?${query}` : '/uhren', { scroll: false })
  }

  useEffect(() => {
    if (!lastFocus || !form.current) return
    const { name, value } = lastFocus
    lastFocus = null
    const selector = value ? `[name="${name}"][value="${CSS.escape(value)}"]` : `[name="${name}"]`
    form.current.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  }, [resetKey])

  return (
    <form
      ref={form}
      id="filter"
      className="filters"
      method="get"
      action="/uhren"
      role="search"
      aria-label="Uhren filtern"
      data-open={open}
      onChange={(e) => apply(e.target as HTMLElement)}
      onSubmit={(e) => {
        e.preventDefault()
        apply()
      }}
    >
      <button type="button" className="btn filters__toggle" aria-expanded={open} aria-controls="filter-body" onClick={() => setOpen((v) => !v)}>
        Filter {activeCount > 0 && `(${activeCount})`}
      </button>
      <div className="filters__body" id="filter-body" key={resetKey}>
        {children}
      </div>
    </form>
  )
}

export function SortSelect({ value }: { value: string }) {
  const router = useRouter()
  const params = useSearchParams()
  return (
    <label>
      Sortierung
      <select
        className="select select--small"
        value={value}
        onChange={(e) => {
          const next = new URLSearchParams(params.toString())
          if (e.target.value === 'neu') next.delete('sort')
          else next.set('sort', e.target.value)
          next.delete('seite')
          const query = next.toString()
          router.replace(query ? `/uhren?${query}` : '/uhren', { scroll: false })
        }}
      >
        <option value="neu">Neuheiten zuerst</option>
        <option value="preis_auf">Preis aufsteigend</option>
        <option value="preis_ab">Preis absteigend</option>
      </select>
    </label>
  )
}
