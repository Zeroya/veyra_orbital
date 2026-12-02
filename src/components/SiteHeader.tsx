import { Link, NavLink } from 'react-router-dom'

const reserveClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'text-champagne' : 'text-paper transition-colors duration-200 hover:text-champagne'

export function SiteHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-champagne/20 bg-void">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-page focus:z-20 focus:bg-void focus:px-3 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <div className="flex items-center justify-between gap-4 px-page py-5">
        <Link to="/" className="font-display text-[1.35rem] leading-none tracking-[-0.03em] no-underline">
          Veyra Orbital
        </Link>
        <nav aria-label="Primary">
          <NavLink to="/reserve" className={reserveClass}>
            Reserve
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
