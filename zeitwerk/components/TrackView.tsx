'use client'

import { useEffect } from 'react'
import { track } from '@/lib/analytics'

export function TrackView({ watchId, brand, reference }: { watchId: number; brand: string; reference: string }) {
  useEffect(() => {
    track('view_watch', { watch_id: watchId, brand, reference })
  }, [watchId, brand, reference])
  return null
}
