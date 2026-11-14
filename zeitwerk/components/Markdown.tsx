import type { ReactNode } from 'react'

// Kleiner, bewusst eingeschränkter Markdown-Renderer für Magazintexte:
// Überschriften (##, ###), Absätze, Listen, **fett**, *kursiv* und [Links](…).
// Es wird nie HTML aus dem Text übernommen – alles läuft über React-Elemente.

function safeHref(url: string): string | null {
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = []
  const pattern = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g
  let last = 0
  let i = 0
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const key = `${keyPrefix}-${i++}`
    if (m[1] != null) out.push(<strong key={key}>{m[1]}</strong>)
    else if (m[2] != null) out.push(<em key={key}>{m[2]}</em>)
    else {
      const href = safeHref(m[4]!)
      if (!href) out.push(m[3])
      else if (href.startsWith('/')) out.push(<a key={key} href={href}>{m[3]}</a>)
      else out.push(<a key={key} href={href} rel="noopener noreferrer">{m[3]}</a>)
    }
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, '\n').split(/\n{2,}/)
  return (
    <>
      {blocks.map((block, i) => {
        const b = block.trim()
        if (!b) return null
        if (b.startsWith('### ')) return <h3 key={i}>{inline(b.slice(4), `h${i}`)}</h3>
        if (b.startsWith('## ')) return <h2 key={i}>{inline(b.slice(3), `h${i}`)}</h2>
        const lines = b.split('\n')
        if (lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2), `l${i}-${j}`)}</li>
              ))}
            </ul>
          )
        }
        return <p key={i}>{inline(lines.join(' '), `p${i}`)}</p>
      })}
    </>
  )
}
