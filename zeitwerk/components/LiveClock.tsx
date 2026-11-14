'use client'

import { useEffect, useRef, type ReactNode } from 'react'

// Stellt die Zeiger der Illustration auf die Uhrzeit des Besuchers.
// Mit „Bewegung reduzieren“ wird die Zeit einmal gesetzt, aber nicht animiert.
export function LiveClock({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const set = () => {
      const now = new Date()
      const s = now.getSeconds()
      const m = now.getMinutes() + s / 60
      const h = (now.getHours() % 12) + m / 60
      const apply = (name: string, deg: number) =>
        root.querySelector(`[data-hand="${name}"]`)?.setAttribute('transform', `rotate(${deg.toFixed(2)} 200 260)`)
      apply('h', h * 30)
      apply('m', m * 6)
      apply('s', s * 6)
    }
    set()
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(set, 1000)
    return () => window.clearInterval(timer)
  }, [])
  return <div ref={ref} style={{ display: 'contents' }}>{children}</div>
}
