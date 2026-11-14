import { toCard } from '@/lib/cards'
import { getPublicWatchesByIds } from '@/lib/watches'

// Öffentliche Kartendaten für die lokal gespeicherte Merkliste.
// Liefert ausschließlich Felder, die auch im Katalog sichtbar sind.
export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get('ids') ?? ''
  const ids = raw.split(',').map((s) => Number(s)).filter((n) => Number.isInteger(n) && n > 0)
  return Response.json({ watches: getPublicWatchesByIds(ids).map(toCard) }, { headers: { 'Cache-Control': 'no-store' } })
}
