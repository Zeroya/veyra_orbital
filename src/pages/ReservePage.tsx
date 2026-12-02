import { Link } from 'react-router-dom'

export function ReservePage() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-end px-page pb-page">
      <h1>Reserve a seat.</h1>
      <p className="mt-8 text-mist">A request to hold one. No card is charged. The seat is paid in ETH.</p>
      <p className="mt-6">
        <Link to="/">Return home</Link>
      </p>
    </main>
  )
}
