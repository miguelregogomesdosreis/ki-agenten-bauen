import Link from 'next/link'
import { siteUrl } from '@/lib/settings'
import { JsonLd } from './JsonLd'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: 'Start', href: '/' }, ...items]
  return (
    <nav className="crumbs container" aria-label="Brotkrumen">
      <ol>
        {all.map((c, i) => (
          <li key={i}>
            {c.href && i < all.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: all.map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: siteUrl() + c.href } : {}),
          })),
        }}
      />
    </nav>
  )
}
