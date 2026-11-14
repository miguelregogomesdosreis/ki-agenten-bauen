import { getAdmin } from '@/lib/auth'
import { get } from '@/lib/db'
import { audit } from '@/lib/guard'
import { readPrivateFile } from '@/lib/storage'

// Private Verkäufer-Uploads. Auslieferung nur mit gültiger Admin-Sitzung (Rolle „admin“).
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdmin()
  if (!admin || admin.role !== 'admin') return new Response('Nicht angemeldet', { status: 401, headers: { 'Cache-Control': 'no-store' } })
  const { id } = await params
  const row = get<{ id: number; stored_name: string; submission_id: number }>('SELECT id, stored_name, submission_id FROM sell_files WHERE id = ?', Number(id) || -1)
  const file = row ? await readPrivateFile(row.stored_name) : null
  if (!row || !file) return new Response('Nicht gefunden', { status: 404 })
  audit(admin.id, 'datei_abgerufen', 'sell', row.submission_id)
  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'private, no-store',
      'Content-Disposition': `inline; filename="verkaufsanfrage-${row.submission_id}-${row.id}.jpg"`,
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
