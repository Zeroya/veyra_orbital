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
          <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
            <circle cx="32" cy="32" r="30" fill="#111" />
            <path
              fill="#fff"
              d="M34 12c-11.6 0-21 9.4-21 21s9.4 21 21 21c-7.8-2.2-13.4-9.6-13.4-18.2S26.2 14.2 34 12z"
            />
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
