import { Link } from 'react-router-dom'
import { SiteChrome } from '../components/SiteChrome'

export function ReservePage() {
  return (
    <SiteChrome>
      <main id="main" className="plain" tabIndex={-1}>
        <h1>Reserve a seat.</h1>
        <p>A request to hold one place on a later flight. Nothing is charged on this page.</p>
        <Link className="seat seat-fill" to="/">
          Return home
        </Link>
      </main>
    </SiteChrome>
  )
}
