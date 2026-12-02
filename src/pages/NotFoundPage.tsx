import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-end px-page pb-page">
      <h1>Page not found.</h1>
      <p className="mt-8">
        <Link to="/">Return home</Link>
      </p>
    </main>
  )
}
