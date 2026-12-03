import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import { Group } from 'three'
import { usePrefersReducedMotion } from '../../lib/motion'
import { DownloadedModel } from './DownloadedModel'

function TurningStation({ reduced }: { reduced: boolean }) {
  const spin = useRef<Group>(null)

  useFrame((_, delta) => {
    if (reduced || !spin.current) {
      return
    }
    spin.current.rotation.y += delta * 0.25
  })

  return (
    <group rotation={[Math.PI / 2, 0.28, 0]}>
      <group ref={spin}>
        <DownloadedModel />
      </group>
    </group>
  )
}

export function StationView() {
  const reduced = usePrefersReducedMotion()

  return (
    <Canvas
      camera={{ position: [0, 0, 8.6], fov: 32 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#050505']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 6, 4]} intensity={2.6} />
      <directionalLight position={[-4, -2, -3]} intensity={0.7} />
      <Suspense fallback={null}>
        <TurningStation reduced={reduced} />
      </Suspense>
    </Canvas>
  )
}
