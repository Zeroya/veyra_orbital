import { Link } from 'react-router-dom'
import { SiteChrome } from '../components/SiteChrome'

export function NotFoundPage() {
  return (
    <SiteChrome>
      <main id="main" className="plain" tabIndex={-1}>
        <h1>Page not found.</h1>
        <Link className="seat seat-line" to="/">
          Return home
        </Link>
      </main>
    </SiteChrome>
  )
}
