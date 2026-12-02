import { lazy, Suspense, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cabinById, type CabinId } from '../../storage/cabins'
import { cabinStatus, useBookingStore } from '../../storage/booking-store'
import { usePrefersReducedMotion } from '../../lib/motion'
import { enterShipVR } from './xr-store'
import { journeyStages, stageFromProgress, type JourneyStage } from './stages'
import { touchWalk } from '../interior/touch-walk'

const JourneyCanvas = lazy(() => import('./JourneyCanvas'))

const copy: Record<JourneyStage, { kicker: string; title: string; body: string }> = {
  earth: {
    kicker: 'Veyra Orbital · 2031',
    title: 'Veyra Orbital',
    body: 'A week on a private station. The ship is still on the ground. Scroll up. Seats are paid in ETH and minted as a seat NFT.',
  },
  launch: {
    kicker: 'Launch',
    title: 'Inside, with the crew',
    body: 'You are already in the cabin. Earth drops away under the window.',
  },
  space: {
    kicker: 'Orbit',
    title: 'The hull, from outside',
    body: 'One ship. Three cabins. Earth fills the dark beside you.',
  },
  rotate: {
    kicker: 'The ship',
    title: 'Turn it in your hands',
    body: 'Drag to look around the hull, the cupola, and the engine bell.',
  },
  inside: {
    kicker: 'The cabins',
    title: 'Начать игру',
    body: 'The corridor is waiting. Look with the mouse, walk with W A S D, and press E at a door.',
  },
}

function scrollToStage(stage: JourneyStage) {
  const node = document.getElementById(stage)
  if (!node) {
    return
  }
  const top = node.offsetTop + node.offsetHeight - window.innerHeight
  window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
}

export function Journey() {
  const reduced = usePrefersReducedMotion()
  const held = useBookingStore((state) => state.held)
  const hold = useBookingStore((state) => state.hold)
  const [progress, setProgress] = useState(0)
  const [coarse, setCoarse] = useState(false)
  const [near, setNear] = useState<CabinId | null>(null)
  const [playing, setPlaying] = useState(false)
  const [vrNote, setVrNote] = useState('')
  const { stage, t } = stageFromProgress(progress)

  useEffect(() => {
    const media = window.matchMedia('(pointer: coarse)')
    const update = () => setCoarse(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const hash = window.location.hash.replace('#', '')
        if (hash === 'inside' || hash === 'rotate' || hash === 'space' || hash === 'launch' || hash === 'earth') {
          scrollToStage(hash)
          return
        }
        scrollToStage('earth')
      })
    })
    return () => {
      window.cancelAnimationFrame(frame)
      history.scrollRestoration = previous
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const journey = document.getElementById('journey')
      if (!journey) {
        return
      }
      const distance = journey.offsetHeight - window.innerHeight
      if (distance <= 0) {
        setProgress(0)
        return
      }
      const travelled = Math.min(distance, Math.max(0, window.scrollY - journey.offsetTop))
      setProgress(1 - travelled / distance)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (stage !== 'inside') {
      setPlaying(false)
    }
  }, [stage])

  const interactive = stage === 'rotate' || (stage === 'inside' && playing)
  const nearCabin = near ? cabinById(near) : null
  const nearStatus = near ? cabinStatus(near, held) : null

  return (
    <div id="journey">
      <div
        className="fixed inset-0 z-0"
        id="ship-view"
        style={{ pointerEvents: interactive ? 'auto' : 'none', touchAction: stage === 'inside' ? 'none' : 'auto' }}
      >
        <Suspense fallback={null}>
          <JourneyCanvas
            stage={stage}
            t={t}
            reduced={reduced}
            coarse={coarse}
            held={held}
            playing={playing}
            onNear={setNear}
          />
        </Suspense>
      </div>

      <div className="relative z-10">
        {[...journeyStages].reverse().map((item) => {
          const panel = copy[item]
          const heading = item === 'earth' ? 'h1' : 'h2'
          return (
            <section
              key={item}
              id={item}
              className="pointer-events-none flex min-h-dvh flex-col justify-end px-page pt-28 pb-28"
              aria-hidden={stage !== item}
            >
              <div className={`pointer-events-none max-w-xl bg-void/75 p-5 sm:p-6 ${item === 'inside' && playing ? 'invisible' : ''}`}>
                <p className="label">{panel.kicker}</p>
                {heading === 'h1' ? (
                  <h1 className="mt-4">{panel.title}</h1>
                ) : (
                  <h2 className="mt-4">{panel.title}</h2>
                )}
                <p className="mt-5 text-mist">{panel.body}</p>
                {item === 'earth' ? (
                  <p className="pointer-events-auto mt-6">
                    <Link to="/reserve">Reserve a seat</Link>
                  </p>
                ) : null}
                {item === 'inside' && nearCabin && nearStatus ? (
                  <div className="pointer-events-auto mt-6 border-t border-champagne/30 pt-4">
                    <p className="text-paper">
                      {nearCabin.name} · {nearCabin.priceEth} ETH · {nearCabin.date}
                    </p>
                    <p className="mt-2 text-mist">{nearCabin.summary}</p>
                    {nearStatus === 'booked' ? (
                      <p className="mt-3 text-champagne">Booked</p>
                    ) : (
                      <button
                        type="button"
                        className="mt-3 border border-champagne px-4 py-2 text-champagne"
                        onClick={() => (nearStatus === 'yours' ? useBookingStore.getState().release(nearCabin.id) : hold(nearCabin.id))}
                      >
                        {nearStatus === 'yours' ? 'Release hold' : 'Hold with ETH'}
                      </button>
                    )}
                    {nearStatus === 'yours' ? (
                      <p className="mt-3 text-mist">Your hold is recorded here. Paying it mints a Veyra seat NFT.</p>
                    ) : null}
                  </div>
                ) : null}
                {item === 'inside' && !playing ? (
                  <p className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
                    <button
                      id="play-ship"
                      type="button"
                      className="border border-champagne bg-champagne px-6 py-3 text-void"
                      onClick={() => setPlaying(true)}
                    >
                      Давай
                    </button>
                    <button
                      type="button"
                      className="border border-paper/40 px-4 py-3"
                      onClick={() => {
                        enterShipVR().catch(() => {
                          setVrNote('This browser has no VR headset. Walking still works here.')
                        })
                      }}
                    >
                      Enter VR
                    </button>
                    {vrNote ? <span className="basis-full text-mist">{vrNote}</span> : null}
                  </p>
                ) : null}
              </div>
            </section>
          )
        })}
      </div>

      {stage === 'inside' && playing ? (
        <p className="fixed bottom-8 left-page z-20 bg-void/80 px-4 py-2 text-paper">
          {near ? 'E — open the door' : 'Mouse to look · W A S D to walk'}
        </p>
      ) : null}

      {stage === 'inside' && playing && coarse ? (
        <div className="fixed right-4 bottom-6 z-20 flex gap-2">
          <HoldButton label="Fwd" name="forward" />
          <HoldButton label="Back" name="backward" />
          <HoldButton label="Left" name="left" />
          <HoldButton label="Right" name="right" />
        </div>
      ) : null}
    </div>
  )
}

function HoldButton({ label, name }: { label: string; name: keyof typeof touchWalk }) {
  return (
    <button
      type="button"
      className="border border-champagne bg-void/80 px-3 py-3 text-sm text-paper"
      onPointerDown={() => {
        touchWalk[name] = true
      }}
      onPointerUp={() => {
        touchWalk[name] = false
      }}
      onPointerLeave={() => {
        touchWalk[name] = false
      }}
    >
      {label}
    </button>
  )
}
