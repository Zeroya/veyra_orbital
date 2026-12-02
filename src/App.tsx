import { usePrefersReducedMotion } from './lib/motion'

export default function App() {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <main
      className="flex min-h-dvh flex-col justify-end px-page pb-page"
      data-motion={reducedMotion ? 'reduced' : 'full'}
    >
      <span className="mb-8 block h-px w-12 bg-champagne" aria-hidden="true" />
      <h1>Veyra Orbital</h1>
      <p className="mt-8 text-mist">Week-long stays on a private station.</p>
    </main>
  )
}
