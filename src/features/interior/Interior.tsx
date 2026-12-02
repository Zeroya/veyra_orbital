import { PointerLockControls, Text, useKeyboardControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'
import { cabinById, type CabinId } from '../../storage/cabins'
import { cabinStatus } from '../../storage/booking-store'
import { DownloadedModel } from '../journey/DownloadedModel'
import { modelUrls } from '../journey/models'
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
  const position = useRef(new Vector3(0, 1.55, -0.4))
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
      <Text position={[0, 0.22, 0]} fontSize={0.12} color={color} anchorX="center" anchorY="middle">
        {`${cabin.name}  ${cabin.priceEth} ETH`}
      </Text>
      <Text position={[0, 0, 0]} fontSize={0.09} color="#f6f1e7" anchorX="center" anchorY="middle">
        {cabin.date}
      </Text>
      <Text position={[0, -0.2, 0]} fontSize={0.1} color={color} anchorX="center" anchorY="middle">
        {label}
      </Text>
    </group>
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
      <color attach="background" args={['#07080c']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[2, 6, 2]} intensity={0.9} />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -2]} rotation={[0, Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -6]} rotation={[0, Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -10]} rotation={[0, Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.room} position={[8, 0, -2]} />
      <DownloadedModel url={modelUrls.room} position={[-8, 0, -6]} />
      <DownloadedModel url={modelUrls.room} position={[8, 0, -10]} />
      <DownloadedModel url={modelUrls.door} position={[2.05, 0, -2]} rotation={[0, Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.door} position={[-2.05, 0, -6]} rotation={[0, -Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.door} position={[2.05, 0, -10]} rotation={[0, Math.PI / 2, 0]} />
      <DownloadedModel url={modelUrls.earth} position={[0, 1.6, -14.5]} size={1.4} />
      <DoorSign id="dawn" position={[1.15, 1.7, -2]} rotation={[0, -Math.PI / 2, 0]} held={held} />
      <DoorSign id="meridian" position={[-1.15, 1.7, -6]} rotation={[0, Math.PI / 2, 0]} held={held} />
      <DoorSign id="apogee" position={[1.15, 1.7, -10]} rotation={[0, -Math.PI / 2, 0]} held={held} />
      <Walker coarse={coarse} onNear={onNear} />
    </>
  )
}
