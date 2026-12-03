import { SiteChrome } from '../components/SiteChrome'
import { ReserveFlow } from '../features/reserve/ReserveFlow'

export function ReservePage() {
  return (
    <SiteChrome>
      <main id="main" className="flow" tabIndex={-1}>
        <ReserveFlow />
      </main>
    </SiteChrome>
  )
}
