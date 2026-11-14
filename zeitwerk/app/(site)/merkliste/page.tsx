import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { WishlistView } from '@/components/WishlistView'

export const metadata: Metadata = {
  title: 'Merkliste',
  description: 'Ihre gemerkten Uhren. Die Merkliste wird nur in Ihrem Browser gespeichert.',
  alternates: { canonical: '/merkliste' },
  robots: { index: false, follow: true },
}

export default function WishlistPage() {
  return (
    <>
      <Breadcrumbs items={[{ label: 'Merkliste' }]} />
      <div className="container page-head">
        <p className="eyebrow">Merkliste</p>
        <h1 className="h1">Ihre gemerkten Uhren</h1>
        <p className="lead">Ohne Konto, ohne Anmeldung. Die Liste liegt nur in diesem Browser und wird nicht an uns übertragen.</p>
      </div>
      <div className="container" style={{ paddingBottom: 'clamp(64px, 8vw, 112px)' }}>
        <WishlistView />
      </div>
    </>
  )
}
