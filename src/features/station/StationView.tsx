import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { Group, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { usePrefersReducedMotion } from '../../lib/motion'
import { DownloadedModel } from './DownloadedModel'

function StudioLight() {
  const { gl, scene } = useThree()

  useMemo(() => {
    const pmrem = new PMREMGenerator(gl)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    gl.toneMappingExposure = 1.2
  }, [gl, scene])

  return null
}

function TurningStation({ reduced }: { reduced: boolean }) {
  const spin = useRef<Group>(null)

  useFrame((_, delta) => {
    if (reduced || !spin.current) {
      return
    }
    spin.current.rotation.y += delta * 0.16
  })

  return (
    <group rotation={[1.0, 0.36, 0.04]}>
      <group ref={spin}>
        <DownloadedModel size={4.35} />
      </group>
    </group>
  )
}

export function StationView() {
  const reduced = usePrefersReducedMotion()

  return (
    <Canvas
      camera={{ position: [0.25, -1.15, 8.35], fov: 30 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#000000']} />
      <StudioLight />
      <ambientLight intensity={0.04} />
      <directionalLight position={[-7, 6, 5]} intensity={7.5} />
      <directionalLight position={[5, 1, 3]} intensity={1.8} />
      <directionalLight position={[1, -5, 1]} intensity={1.1} />
      <Suspense fallback={null}>
        <TurningStation reduced={reduced} />
      </Suspense>
    </Canvas>
  )
}
