import { KeyboardControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect } from 'react'
import { XR, createXRStore } from '@react-three/xr'
import { Exterior } from './Exterior'
import { registerVR } from './xr-store'
import type { JourneyStage } from './stages'
import { Interior } from '../interior/Interior'
import type { CabinId } from '../../storage/cabins'

const keyMap = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'use', keys: ['KeyE'] },
]

const xrStore = createXRStore()

export default function JourneyCanvas({
  stage,
  t,
  reduced,
  coarse,
  held,
  playing,
  onNear,
}: {
  stage: JourneyStage
  t: number
  reduced: boolean
  coarse: boolean
  held: Partial<Record<CabinId, true>>
  playing: boolean
  onNear: (id: CabinId | null) => void
}) {
  useEffect(() => {
    registerVR(() => xrStore.enterVR())
  }, [])

  return (
    <KeyboardControls map={keyMap}>
      <Canvas
        id="ship-canvas"
        camera={{ position: [3.5, 1.7, 5.6], fov: 42 }}
        dpr={coarse ? 1 : [1, 1.5]}
        gl={{ antialias: !coarse, powerPreference: 'high-performance' }}
      >
        <XR store={xrStore}>
          {stage === 'inside' ? (
            <Interior coarse={coarse} held={held} playing={playing} onNear={onNear} />
          ) : (
            <Exterior stage={stage} t={t} reduced={reduced} />
          )}
        </XR>
      </Canvas>
    </KeyboardControls>
  )
}
