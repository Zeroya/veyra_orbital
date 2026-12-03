import { Link } from 'react-router-dom'
import { SiteChrome } from '../components/SiteChrome'
import { StationView } from '../features/station/StationView'

function Altitude({ id, menu = false }: { id?: string; menu?: boolean }) {
  return (
    <p className="altitude" id={id}>
      {menu ? (
        <span className="menu" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : null}
      <span aria-hidden="true">‹</span>
      Altitude: 408 km
      <span aria-hidden="true">›</span>
    </p>
  )
}

export function HomePage() {
  return (
    <SiteChrome>
      <main id="main" className="board" tabIndex={-1}>
        <section className="copy" id="experience" aria-labelledby="retreat-title">
          <Altitude id="logistics" menu />
          <h1 className="headline" id="retreat-title">
            <span className="headline-main">
              The orbital
              <br />
              retreat
            </span>
            <span className="headline-row">
              <span className="spine">In orbit</span>
              <span className="headline-sub">Veyra Orbital</span>
            </span>
          </h1>
          <p className="lede">
            A singular escape in low Earth orbit. Experience weightlessness, unparalleled vistas, and the
            pinnacle of off-world architecture.
          </p>
          <div className="actions">
            <Link className="seat seat-fill" to="/reserve">
              Reserve a seat
            </Link>
            <Link className="seat seat-line" to="/reserve">
              Reserve a seat <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="copy-foot">
            <Altitude />
            <a className="down" href="#station" aria-label="The station">
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
        <section className="stage" id="station" aria-label="The station, turning">
          <p className="corner corner-tl">Altitude: 408 km</p>
          <p className="corner corner-tr">Altitude: 208 km</p>
          <StationView />
          <p className="corner corner-bl">Altitude: 408 km</p>
          <p className="corner corner-br">Altitude: 408 km</p>
        </section>
      </main>
    </SiteChrome>
  )
}
