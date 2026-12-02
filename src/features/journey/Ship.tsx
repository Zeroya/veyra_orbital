import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { Toon } from './materials'

export function Ship({ flaming = false }: { flaming?: boolean }) {
  const flame = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (!flame.current) {
      return
    }
    flame.current.scale.y = 1 + Math.sin(clock.elapsedTime * 16) * 0.18
  })

  return (
    <group>
      <mesh position={[0, 1.35, 0]}>
        <capsuleGeometry args={[0.58, 1.5, 6, 16]} />
        <Toon color="#f7f1e6" />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.14, 20]} />
        <Toon color="#c6a36a" />
      </mesh>
      <mesh position={[0, 2.9, 0]}>
        <coneGeometry args={[0.58, 1.1, 20]} />
        <Toon color="#c6a36a" />
      </mesh>
      <mesh position={[0, 1.95, 0.52]}>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial color="#8ec8ee" />
      </mesh>
      <mesh position={[0.62, 0.48, 0]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.55, 0.72, 0.08]} />
        <Toon color="#e7c98a" />
      </mesh>
      <mesh position={[-0.62, 0.48, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.55, 0.72, 0.08]} />
        <Toon color="#e7c98a" />
      </mesh>
      <mesh position={[0, 0.42, -0.48]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.08, 0.6, 0.4]} />
        <Toon color="#e7c98a" />
      </mesh>
      {flaming ? (
        <mesh ref={flame} position={[0, -0.15, 0]}>
          <coneGeometry args={[0.28, 0.9, 12]} />
          <meshBasicMaterial color="#ffb15a" />
        </mesh>
      ) : null}
    </group>
  )
}

export function Crew({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.22, 0.42, 4, 10]} />
        <Toon color="#f4efe6" />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <Toon color="#f0c2a0" />
      </mesh>
      <mesh position={[0, 1.14, 0.12]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color="#243044" />
      </mesh>
    </group>
  )
}

export function EarthGlobe({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[1, 28, 28]} />
        <Toon color="#3d88c4" />
      </mesh>
      <mesh position={[0.35, 0.2, 0.85]}>
        <sphereGeometry args={[0.38, 14, 14]} />
        <Toon color="#6eae62" />
      </mesh>
      <mesh position={[-0.45, -0.15, 0.78]}>
        <sphereGeometry args={[0.28, 12, 12]} />
        <Toon color="#8fba6a" />
      </mesh>
    </group>
  )
}
