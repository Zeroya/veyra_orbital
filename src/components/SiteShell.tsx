import { Route, Routes } from 'react-router-dom'
import { usePrefersReducedMotion } from '../lib/motion'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ReservePage } from '../pages/ReservePage'

export function SiteShell() {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <div className="flex min-h-dvh flex-col" data-motion={reducedMotion ? 'reduced' : 'full'}>
      <SiteHeader />
      <div className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/reserve" element={<ReservePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <SiteFooter />
    </div>
  )
}
