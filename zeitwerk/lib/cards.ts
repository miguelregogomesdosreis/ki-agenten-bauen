import type { CardWatch } from '@/components/WatchCard'
import { mediaSrc, mediaSrcSet } from './storage'
import type { PublicWatch } from './watches'

export function toCard(w: PublicWatch): CardWatch {
  const img = w.images[0]
  return {
    id: w.id,
    slug: w.slug,
    brand: w.brand,
    model: w.model,
    reference: w.reference,
    year: w.year,
    condition: w.condition,
    priceEur: w.priceEur,
    priceOnRequest: w.priceOnRequest,
    status: w.status,
    isDemo: w.isDemo,
    illustration: w.illustration,
    image: img ? { src: mediaSrc(img.fileBase, 480), srcSet: mediaSrcSet(img.fileBase), alt: img.alt } : null,
  }
}
