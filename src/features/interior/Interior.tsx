import { PointerLockControls, Text, useKeyboardControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'
import { cabinById, type CabinId } from '../../storage/cabins'
import { cabinStatus } from '../../storage/booking-store'
import { EarthGlobe } from '../journey/Ship'
import { Toon } from '../journey/materials'
import { canWalk, nearestDoor } from './layout'
import { touchWalk } from './touch-walk'

function Walker({
  coarse,
  onNear,
}: {
  coarse: boolean
  onNear: (id: CabinId | null) => void
}) {
  const camera = useThree((state) => state.camera)
  const [, getKeys] = useKeyboardControls()
  const position = useRef(new Vector3(0, 1.55, 0.35))
  const yaw = useRef(Math.PI)
  const direction = useRef(new Vector3())
  const strafe = useRef(new Vector3())
  const near = useRef<CabinId | null>(null)

  useEffect(() => {
    camera.position.copy(position.current)
    if (coarse) {
      camera.rotation.set(0, yaw.current, 0)
    }
  }, [camera, coarse])

  useFrame((_, delta) => {
    const keys = getKeys()
    const forward = Boolean(keys.forward) || touchWalk.forward
    const backward = Boolean(keys.backward) || touchWalk.backward
    const left = Boolean(keys.left) || touchWalk.left
    const right = Boolean(keys.right) || touchWalk.right
    const step = 2.3 * delta

    if (coarse) {
      if (left) {
        yaw.current += delta * 1.7
      }
      if (right) {
        yaw.current -= delta * 1.7
      }
      camera.rotation.set(0, yaw.current, 0)
      direction.current.set(Math.sin(yaw.current), 0, -Math.cos(yaw.current))
    } else {
      camera.getWorldDirection(direction.current)
      direction.current.y = 0
      if (direction.current.lengthSq() > 0) {
        direction.current.normalize()
      }
    }

    strafe.current.set(direction.current.z, 0, -direction.current.x)
    let moveX = 0
    let moveZ = 0
    if (forward) {
      moveX += direction.current.x * step
      moveZ += direction.current.z * step
    }
    if (backward) {
      moveX -= direction.current.x * step
      moveZ -= direction.current.z * step
    }
    if (!coarse && left) {
      moveX -= strafe.current.x * step
      moveZ -= strafe.current.z * step
    }
    if (!coarse && right) {
      moveX += strafe.current.x * step
      moveZ += strafe.current.z * step
    }

    const nextX = position.current.x + moveX
    const nextZ = position.current.z + moveZ
    if (canWalk(nextX, position.current.z)) {
      position.current.x = nextX
    }
    if (canWalk(position.current.x, nextZ)) {
      position.current.z = nextZ
    }
    camera.position.set(position.current.x, 1.55, position.current.z)

    const nextNear = nearestDoor(position.current.x, position.current.z)
    if (nextNear !== near.current) {
      near.current = nextNear
      onNear(nextNear)
    }
  })

  return coarse ? null : <PointerLockControls selector="#ship-view" />
}

function DoorSign({
  id,
  position,
  rotation,
  held,
}: {
  id: CabinId
  position: [number, number, number]
  rotation: [number, number, number]
  held: Partial<Record<CabinId, true>>
}) {
  const cabin = cabinById(id)
  const status = cabinStatus(id, held)
  const label = status === 'booked' ? 'Booked' : status === 'yours' ? 'Your hold' : 'Open'
  const color = status === 'open' ? '#e7c98a' : status === 'yours' ? '#8fb86e' : '#d08a86'

  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[1.2, 0.9, 0.06]} />
        <Toon color={color} />
      </mesh>
      <Text position={[0, 0.2, 0.05]} fontSize={0.1} color="#1c140e" anchorX="center" anchorY="middle">
        {`${cabin.name}  ${cabin.priceEth} ETH`}
      </Text>
      <Text position={[0, -0.02, 0.05]} fontSize={0.08} color="#1c140e" anchorX="center" anchorY="middle">
        {cabin.date}
      </Text>
      <Text position={[0, -0.22, 0.05]} fontSize={0.09} color="#1c140e" anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
  )
}

function CabinRoom({ center, outward }: { center: [number, number]; outward: -1 | 1 }) {
  const [x, z] = center
  const far = x + outward * 1.55

  return (
    <group>
      <mesh position={[x, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.1, 2.6]} />
        <Toon color="#e0b57a" />
      </mesh>
      <mesh position={[x, 2.45, z]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.1, 2.6]} />
        <Toon color="#f6e3c6" />
      </mesh>
      <mesh position={[far, 1.25, z]}>
        <boxGeometry args={[0.08, 2.5, 2.6]} />
        <Toon color="#f4d2aa" />
      </mesh>
      <mesh position={[x, 1.25, z - 1.3]}>
        <boxGeometry args={[3.1, 2.5, 0.08]} />
        <Toon color="#f7dcc0" />
      </mesh>
      <mesh position={[x, 1.25, z + 1.3]}>
        <boxGeometry args={[3.1, 2.5, 0.08]} />
        <Toon color="#f7dcc0" />
      </mesh>
      <mesh position={[x - outward * 0.35, 0.28, z + 0.2]}>
        <boxGeometry args={[1.15, 0.28, 1.7]} />
        <Toon color="#f7f1e6" />
      </mesh>
      <mesh position={[x - outward * 0.35, 0.48, z + 0.85]}>
        <boxGeometry args={[1.1, 0.12, 0.42]} />
        <Toon color="#d98b8b" />
      </mesh>
    </group>
  )
}

function Wall({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <Toon color="#f3d3ad" />
    </mesh>
  )
}

export function Interior({
  coarse,
  held,
  onNear,
}: {
  coarse: boolean
  held: Partial<Record<CabinId, true>>
  onNear: (id: CabinId | null) => void
}) {
  return (
    <>
      <color attach="background" args={['#1a120e']} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[0, 4, -4]} intensity={0.85} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5.4]}>
        <planeGeometry args={[2.3, 12.8]} />
        <Toon color="#d7a15c" />
      </mesh>
      <mesh position={[0, 2.5, -5.4]}>
        <boxGeometry args={[2.3, 0.08, 12.8]} />
        <Toon color="#f8e6cb" />
      </mesh>
      <Wall position={[-1.15, 1.25, -0.8]} size={[0.08, 2.5, 3.3]} />
      <Wall position={[-1.15, 1.25, -6.35]} size={[0.08, 2.5, 5.4]} />
      <Wall position={[-1.15, 1.25, -10.95]} size={[0.08, 2.5, 1.3]} />
      <Wall position={[1.15, 1.25, -2.3]} size={[0.08, 2.5, 6.3]} />
      <Wall position={[1.15, 1.25, -9.1]} size={[0.08, 2.5, 5.1]} />
      <mesh position={[0, 1.3, -11.75]}>
        <boxGeometry args={[2.3, 2.6, 0.08]} />
        <Toon color="#f3d3ad" />
      </mesh>
      <mesh position={[0, 1.45, -11.68]}>
        <circleGeometry args={[0.55, 24]} />
        <meshBasicMaterial color="#9fd0ee" />
      </mesh>
      <EarthGlobe position={[0, 1.45, -12.15]} scale={0.26} />
      <CabinRoom center={[-2.85, -3]} outward={-1} />
      <CabinRoom center={[2.85, -6]} outward={1} />
      <CabinRoom center={[-2.95, -9.65]} outward={-1} />
      <DoorSign id="dawn" position={[-1.22, 1.55, -3]} rotation={[0, Math.PI / 2, 0]} held={held} />
      <DoorSign id="meridian" position={[1.22, 1.55, -6]} rotation={[0, -Math.PI / 2, 0]} held={held} />
      <DoorSign id="apogee" position={[-1.22, 1.55, -9.65]} rotation={[0, Math.PI / 2, 0]} held={held} />
      <Walker coarse={coarse} onNear={onNear} />
    </>
  )
}
