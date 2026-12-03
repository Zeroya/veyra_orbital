import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

const links = [
  { href: '/#station', label: 'The station' },
  { href: '/reserve', label: 'Reserves' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#logistics', label: 'Logistics' },
  { href: '/#station', label: 'Orbital reward' },
]

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <Link to="/" className="mark" aria-label="Veyra Orbital, home">
          <svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">
            <circle cx="24" cy="24" r="18" fill="none" stroke="#111" strokeWidth="1.4" />
            <circle cx="24" cy="24" r="6" fill="none" stroke="#111" strokeWidth="1.4" />
            <path d="M24 6v6M24 36v6M6 24h6M36 24h6" stroke="#111" strokeWidth="1.4" />
          </svg>
        </Link>
        <p className="wordmark">VEYRA ORBITAL</p>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.label} to={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  )
}
