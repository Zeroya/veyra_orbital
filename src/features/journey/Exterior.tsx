import { OrbitControls, Stars } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import type { JourneyStage } from './stages'
import { Crew, EarthGlobe, Ship } from './Ship'
import { Toon } from './materials'

function CameraRig({
  stage,
  reduced,
}: {
  stage: JourneyStage
  reduced: boolean
}) {
  const desired = useMemo(() => new Vector3(), [])
  const look = useMemo(() => new Vector3(), [])
  const { camera } = useThree()

  useFrame(() => {
    if (stage === 'rotate' || stage === 'inside') {
      return
    }

    if (stage === 'earth') {
      desired.set(3.5, 1.7, 5.6)
      look.set(0, 1.2, 0)
    } else if (stage === 'launch') {
      desired.set(0.05, 1.65, 1.15)
      look.set(0, 1.55, -2)
    } else {
      desired.set(4.8, 2.1, 6.2)
      look.set(0, 1.3, 0)
    }

    if (reduced) {
      camera.position.copy(desired)
    } else {
      camera.position.lerp(desired, 0.08)
    }
    camera.lookAt(look)
  })

  return null
}

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[7, 40]} />
        <Toon color="#79a85f" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[7, 16, 40]} />
        <Toon color="#e2d2ae" />
      </mesh>
      <mesh position={[-3.1, 0.45, -1.2]}>
        <sphereGeometry args={[1.05, 18, 18]} />
        <Toon color="#8fb86e" />
      </mesh>
      <mesh position={[2.6, 0.28, -2.1]}>
        <sphereGeometry args={[0.7, 16, 16]} />
        <Toon color="#9dc47a" />
      </mesh>
    </group>
  )
}

function LaunchCabin({ climb }: { climb: number }) {
  return (
    <group>
      <mesh position={[0, 0.45, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 2.8]} />
        <Toon color="#e7c49a" />
      </mesh>
      <mesh position={[0, 2.7, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 2.8]} />
        <Toon color="#f6e2c4" />
      </mesh>
      <mesh position={[-1.2, 1.55, -0.3]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 2.3]} />
        <Toon color="#f3d7b0" />
      </mesh>
      <mesh position={[1.2, 1.55, -0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 2.3]} />
        <Toon color="#f3d7b0" />
      </mesh>
      <mesh position={[-0.85, 1.55, -1.7]}>
        <planeGeometry args={[0.7, 2.2]} />
        <Toon color="#f3d7b0" />
      </mesh>
      <mesh position={[0.85, 1.55, -1.7]}>
        <planeGeometry args={[0.7, 2.2]} />
        <Toon color="#f3d7b0" />
      </mesh>
      <mesh position={[0, 2.45, -1.7]}>
        <planeGeometry args={[1.1, 0.45]} />
        <Toon color="#f3d7b0" />
      </mesh>
      <EarthGlobe position={[0, 0.2 - climb * 2.2, -6]} scale={1.6 - climb * 0.55} />
      <Crew position={[-0.55, 0.45, 0.1]} />
      <Crew position={[0.62, 0.45, -0.15]} />
    </group>
  )
}

export function Exterior({
  stage,
  t,
  reduced,
}: {
  stage: JourneyStage
  t: number
  reduced: boolean
}) {
  const background = stage === 'earth' ? '#8ebcde' : stage === 'launch' ? '#1d3348' : '#07080c'

  return (
    <>
      <color attach="background" args={[background]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 4]} intensity={1.3} />
      <CameraRig stage={stage} reduced={reduced} />
      {stage === 'earth' ? (
        <>
          <Ground />
          <Ship />
        </>
      ) : null}
      {stage === 'launch' ? <LaunchCabin climb={t} /> : null}
      {stage === 'space' || stage === 'rotate' ? (
        <>
          <Stars radius={50} depth={20} count={reduced ? 200 : 700} factor={2} fade speed={reduced ? 0 : 0.3} />
          <EarthGlobe position={[-1.5, -1.2, -8]} scale={2.4} />
          <Ship />
        </>
      ) : null}
      {stage === 'rotate' ? (
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={!reduced} autoRotateSpeed={0.7} target={[0, 1.3, 0]} />
      ) : null}
    </>
  )
}
