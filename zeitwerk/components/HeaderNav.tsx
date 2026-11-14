'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useWishlist } from '@/lib/wishlist'

const LINKS = [
  { href: '/uhren', label: 'Uhren' },
  { href: '/kommission', label: 'Kommission' },
  { href: '/suchauftrag', label: 'Suchauftrag' },
  { href: '/magazin', label: 'Magazin' },
  { href: '/ueber-uns', label: 'Über uns' },
  { href: '/kontakt', label: 'Kontakt' },
]

export function HeaderNav() {
  const pathname = usePathname()
  const { ids } = useWishlist()
  const menu = useRef<HTMLDetailsElement>(null)
  const current = (href: string) => (pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined)

  // Mobiles Menü nach einem Seitenwechsel schließen
  useEffect(() => {
    if (menu.current) menu.current.open = false
  }, [pathname])

  const wish = (
    <Link href="/merkliste" className="wish-link" aria-current={current('/merkliste')}>
      Merkliste
      <span className="wish-count tnum" data-empty={ids.length === 0}>
        <span className="sr-only">Anzahl gemerkter Uhren: </span>
        {ids.length}
      </span>
    </Link>
  )

  return (
    <>
      <nav aria-label="Hauptnavigation" className="nav--desktop">
        <ul className="nav">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={current(l.href)}>{l.label}</Link>
            </li>
          ))}
          <li>{wish}</li>
          <li>
            <Link href="/verkaufen" className="nav__cta" aria-current={current('/verkaufen')}>Uhr verkaufen</Link>
          </li>
        </ul>
      </nav>
      <details className="menu" ref={menu}>
        <summary>
          <span className="menu__icon" aria-hidden="true" />
          Menü
        </summary>
        <nav className="menu__panel" aria-label="Hauptnavigation mobil">
          <ul>
            <li><Link href="/verkaufen" aria-current={current('/verkaufen')}>Uhr verkaufen <span aria-hidden="true">→</span></Link></li>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={current(l.href)}>{l.label} <span aria-hidden="true">→</span></Link>
              </li>
            ))}
            <li>{wish}</li>
          </ul>
        </nav>
      </details>
    </>
  )
}
