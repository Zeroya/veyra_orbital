import { NavLink } from 'react-router-dom'

const footerLink = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'text-champagne' : 'text-mist hover:text-paper'

export function SiteFooter() {
  return (
    <footer className="px-page pb-page">
      <div className="flex flex-col gap-6 border-t border-champagne/20 pt-8 sm:flex-row sm:items-end sm:justify-between">
        <p className="font-display text-[1.75rem] leading-none tracking-[-0.03em] text-paper">Veyra Orbital</p>
        <nav aria-label="Footer" className="flex gap-6 text-sm">
          <NavLink to="/" className={footerLink} end>
            Home
          </NavLink>
          <NavLink to="/reserve" className={footerLink}>
            Reserve a seat
          </NavLink>
        </nav>
      </div>
    </footer>
  )
}
