import { readMedia } from '@/lib/storage'

// Öffentliche Uhrenfotos. Dateinamen sind zufällig und unveränderlich, daher lange cachebar.
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const file = await readMedia(name)
  if (!file) return new Response('Nicht gefunden', { status: 404 })
  return new Response(new Uint8Array(file), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
  })
}
