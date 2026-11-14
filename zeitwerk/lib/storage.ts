import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { UPLOAD_MAX_BYTES } from './domain'

// Zwei getrennte Bereiche:
//   storage/private  – Verkäufer-Uploads. Nur über /admin/dateien/[id] mit Admin-Sitzung abrufbar.
//   storage/media    – Uhrenfotos aus dem Adminbereich. Öffentlich über /media/[name].
// Beide liegen außerhalb von /public und werden nie direkt vom Webserver ausgeliefert.

function root(): string {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.STORAGE_DIR || './storage')
}
export const privateDir = () => path.join(root(), 'private')
export const mediaDir = () => path.join(root(), 'media')

const SAFE_NAME = /^[a-f0-9-]{36}(-\d{3,4})?\.(jpg|webp)$/

export function safeStoredName(name: string): boolean {
  return SAFE_NAME.test(name)
}

export class UploadError extends Error {}

/** Erkennt den Bildtyp an den ersten Bytes – nicht an Dateiendung oder gemeldetem MIME-Typ. */
function sniff(buf: Buffer): 'jpeg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp'
  return null
}

async function readChecked(file: File): Promise<Buffer> {
  if (file.size === 0) throw new UploadError('Die Datei ist leer.')
  if (file.size > UPLOAD_MAX_BYTES) throw new UploadError('Die Datei ist größer als 8 MB.')
  const buf = Buffer.from(await file.arrayBuffer())
  if (!sniff(buf)) throw new UploadError('Nur JPEG-, PNG- oder WebP-Bilder sind möglich.')
  return buf
}

/**
 * Speichert ein privates Bild. Es wird vollständig neu kodiert: Das entfernt Metadaten
 * (z. B. GPS-Koordinaten) und macht präparierte Dateien unschädlich.
 */
export async function storePrivateImage(file: File): Promise<{ storedName: string; size: number }> {
  const input = await readChecked(file)
  let output: Buffer
  try {
    output = await sharp(input, { limitInputPixels: 50_000_000, failOn: 'error' })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 84 })
      .toBuffer()
  } catch {
    throw new UploadError('Das Bild konnte nicht gelesen werden.')
  }
  const storedName = `${randomUUID()}.jpg`
  await fs.mkdir(/* turbopackIgnore: true */ privateDir(), { recursive: true })
  await fs.writeFile(/* turbopackIgnore: true */ path.join(privateDir(), storedName), output, { mode: 0o600 })
  return { storedName, size: output.length }
}

export async function deletePrivateFile(storedName: string) {
  if (!safeStoredName(storedName)) return
  await fs.rm(/* turbopackIgnore: true */ path.join(privateDir(), storedName), { force: true })
}

export async function readPrivateFile(storedName: string): Promise<Buffer | null> {
  if (!safeStoredName(storedName)) return null
  try {
    return await fs.readFile(/* turbopackIgnore: true */ path.join(privateDir(), storedName))
  } catch {
    return null
  }
}

export const MEDIA_WIDTHS = [480, 960, 1600] as const

/** Speichert ein öffentliches Uhrenfoto in drei Breiten (WebP, ohne Metadaten). */
export async function storeMediaImage(file: File): Promise<{ fileBase: string; width: number; height: number }> {
  const input = await readChecked(file)
  const fileBase = randomUUID()
  await fs.mkdir(/* turbopackIgnore: true */ mediaDir(), { recursive: true })
  try {
    const base = sharp(input, { limitInputPixels: 50_000_000, failOn: 'error' }).rotate()
    const meta = await base.clone().toBuffer({ resolveWithObject: true })
    for (const w of MEDIA_WIDTHS) {
      await base
        .clone()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(/* turbopackIgnore: true */ path.join(mediaDir(), `${fileBase}-${w}.webp`))
    }
    return { fileBase, width: meta.info.width, height: meta.info.height }
  } catch {
    await deleteMedia(fileBase)
    throw new UploadError('Das Bild konnte nicht gelesen werden.')
  }
}

export async function deleteMedia(fileBase: string) {
  if (!/^[a-f0-9-]{36}$/.test(fileBase)) return
  await Promise.all(MEDIA_WIDTHS.map((w) => fs.rm(/* turbopackIgnore: true */ path.join(mediaDir(), `${fileBase}-${w}.webp`), { force: true })))
}

export async function readMedia(name: string): Promise<Buffer | null> {
  if (!safeStoredName(name) || !name.endsWith('.webp')) return null
  try {
    return await fs.readFile(/* turbopackIgnore: true */ path.join(mediaDir(), name))
  } catch {
    return null
  }
}

export function mediaSrcSet(fileBase: string): string {
  return MEDIA_WIDTHS.map((w) => `/media/${fileBase}-${w}.webp ${w}w`).join(', ')
}
export function mediaSrc(fileBase: string, width: (typeof MEDIA_WIDTHS)[number] = 960): string {
  return `/media/${fileBase}-${width}.webp`
}
