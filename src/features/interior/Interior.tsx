import { PointerLockControls, Text, useAnimations, useGLTF, useKeyboardControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Box3, Group, LoopOnce, Vector3 } from 'three'
import { cabinById, type CabinId } from '../../storage/cabins'
import { cabinStatus } from '../../storage/booking-store'
import { DownloadedModel } from '../journey/DownloadedModel'
import { modelUrls } from '../journey/models'
import { canWalk, nearestDoor } from './layout'
import { touchWalk } from './touch-walk'

function PreviewCamera() {
  const camera = useThree((state) => state.camera)

  useFrame(() => {
    camera.position.set(0.4, 7.2, 16)
    camera.lookAt(0.2, 1.4, -4)
  })

  return null
}

function Walker({
  coarse,
  playing,
  onNear,
  onToggle,
}: {
  coarse: boolean
  playing: boolean
  onNear: (id: CabinId | null) => void
  onToggle: (id: CabinId) => void
}) {
  const camera = useThree((state) => state.camera)
  const [, getKeys] = useKeyboardControls()
  const position = useRef(new Vector3(0, 1.55, -0.4))
  const yaw = useRef(0)
  const direction = useRef(new Vector3())
  const strafe = useRef(new Vector3())
  const near = useRef<CabinId | null>(null)
  const useHeld = useRef(false)

  useEffect(() => {
    if (!playing) {
      return
    }
    position.current.set(0, 1.55, -0.4)
    camera.position.copy(position.current)
    if (coarse) {
      camera.rotation.set(0, yaw.current, 0)
    } else {
      camera.lookAt(0, 1.55, -8)
    }
  }, [camera, coarse, playing])

  useFrame((_, delta) => {
    if (!playing) {
      return
    }
    const keys = getKeys()
    const forward = Boolean(keys.forward) || touchWalk.forward
    const backward = Boolean(keys.backward) || touchWalk.backward
    const left = Boolean(keys.left) || touchWalk.left
    const right = Boolean(keys.right) || touchWalk.right
    const step = 2.3 * delta

    if (coarse) {
      if (left) {
        yaw.current -= delta * 1.7
      }
      if (right) {
        yaw.current += delta * 1.7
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

    strafe.current.set(-direction.current.z, 0, direction.current.x)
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
    const using = Boolean(keys.use)
    if (using && !useHeld.current && near.current) {
      onToggle(near.current)
    }
    useHeld.current = using
  })

  if (coarse) {
    return null
  }
  return <PointerLockControls selector={playing ? '#ship-view' : '#play-ship'} />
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

function CabinDoor({
  position,
  rotation,
  open,
}: {
  position: [number, number, number]
  rotation: [number, number, number]
  open: boolean
}) {
  const { scene, animations } = useGLTF(modelUrls.door)
  const fitted = useMemo(() => {
    const clone = scene.clone(true)
    const measured = new Box3().setFromObject(clone)
    const height = measured.max.y - measured.min.y || 1
    clone.scale.setScalar(2.6 / height)
    clone.updateWorldMatrix(true, true)
    const grounded = new Box3().setFromObject(clone)
    clone.position.y -= grounded.min.y
    const group = new Group()
    group.add(clone)
    return { group, clone }
  }, [scene])
  const { actions } = useAnimations(animations, fitted.clone)
  const ready = useRef(false)

  useEffect(() => {
    const clip = open ? actions.open : actions.close
    if (!clip) {
      return
    }
    if (!ready.current) {
      ready.current = true
      return
    }
    clip.reset()
    clip.setLoop(LoopOnce, 1)
    clip.clampWhenFinished = true
    clip.play()
  }, [actions, open])

  return <primitive object={fitted.group} position={position} rotation={rotation} />
}

function Gear({
  url,
  position,
  rotation = [0, 0, 0],
  size = 1.15,
}: {
  url: string
  position: [number, number, number]
  rotation?: [number, number, number]
  size?: number
}) {
  return <DownloadedModel url={url} position={position} rotation={rotation} size={size} axis="y" />
}

export function Interior({
  coarse,
  held,
  playing,
  onNear,
}: {
  coarse: boolean
  held: Partial<Record<CabinId, true>>
  playing: boolean
  onNear: (id: CabinId | null) => void
}) {
  const [open, setOpen] = useState<Partial<Record<CabinId, boolean>>>({})

  return (
    <>
      <color attach="background" args={['#141c28']} />
      <ambientLight intensity={1.35} />
      <hemisphereLight args={['#f3efe4', '#2a3344', 0.55]} />
      <directionalLight position={[4, 8, 6]} intensity={1.2} />
      <pointLight position={[8, 3.2, -2]} intensity={18} distance={14} color="#ffe6c4" />
      <pointLight position={[-8, 3.2, -6]} intensity={16} distance={14} color="#d5e6ff" />
      <pointLight position={[8, 3.2, -10]} intensity={16} distance={14} color="#f0d8ff" />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -2]} rotation={[0, Math.PI / 2, 0]} size={4} axis="x" />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -6]} rotation={[0, Math.PI / 2, 0]} size={4} axis="x" />
      <DownloadedModel url={modelUrls.corridor} position={[0, 0, -10]} rotation={[0, Math.PI / 2, 0]} size={4} axis="x" />
      <DownloadedModel url={modelUrls.room} position={[8, 0, -2]} size={11.6} axis="x" />
      <DownloadedModel url={modelUrls.room} position={[-8, 0, -6]} size={11.6} axis="x" />
      <DownloadedModel url={modelUrls.room} position={[8, 0, -10]} size={11.6} axis="x" />
      <CabinDoor position={[2.05, 0, -2]} rotation={[0, Math.PI / 2, 0]} open={Boolean(open.dawn)} />
      <CabinDoor position={[-2.05, 0, -6]} rotation={[0, -Math.PI / 2, 0]} open={Boolean(open.meridian)} />
      <CabinDoor position={[2.05, 0, -10]} rotation={[0, Math.PI / 2, 0]} open={Boolean(open.apogee)} />
      <Gear url={modelUrls.bunk} position={[6.4, 0, -3.4]} rotation={[0, 0.4, 0]} size={1.3} />
      <Gear url={modelUrls.locker} position={[9.5, 0, -1.1]} rotation={[0, -0.6, 0]} />
      <Gear url={modelUrls.chair} position={[7.4, 0, -0.7]} rotation={[0, 1.2, 0]} />
      <Gear url={modelUrls.lamp} position={[8.8, 0, -3.6]} size={0.7} />
      <Gear url={modelUrls.crate} position={[9.6, 0, -3.5]} rotation={[0, 0.3, 0]} size={0.85} />
      <Gear url={modelUrls.table} position={[6.2, 0, -0.6]} rotation={[0, 0.6, 0]} size={1.05} />
      <Gear url={modelUrls.terminal} position={[-6.5, 0, -4.7]} rotation={[0, 2.4, 0]} />
      <Gear url={modelUrls.console} position={[-9.4, 0, -7.1]} rotation={[0, 0.8, 0]} size={1.3} />
      <Gear url={modelUrls.table} position={[-8.1, 0, -5.1]} rotation={[0, 0.2, 0]} size={1} />
      <Gear url={modelUrls.chair} position={[-7.2, 0, -5.8]} rotation={[0, 2.2, 0]} />
      <Gear url={modelUrls.holo} position={[-9.6, 0, -4.8]} rotation={[0, 1.1, 0]} size={1.2} />
      <Gear url={modelUrls.lamp} position={[-6.8, 0, -7.2]} size={0.75} />
      <Gear url={modelUrls.crate} position={[-10.2, 0, -6.4]} rotation={[0, 0.8, 0]} size={0.8} />
      <Gear url={modelUrls.medical} position={[6.5, 0, -11.1]} rotation={[0, 0.5, 0]} size={1.6} />
      <Gear url={modelUrls.cryo} position={[9.3, 0, -11.3]} rotation={[0, -0.4, 0]} size={1.8} />
      <Gear url={modelUrls.oxygen} position={[9.6, 0, -8.8]} size={1.2} />
      <Gear url={modelUrls.locker} position={[6.6, 0, -8.9]} rotation={[0, 1.4, 0]} />
      <Gear url={modelUrls.chair} position={[7.8, 0, -9.2]} rotation={[0, 2.4, 0]} />
      <Gear url={modelUrls.lamp} position={[10.2, 0, -9.6]} size={0.75} />
      <DownloadedModel url={modelUrls.earth} position={[0, 1.6, -14.5]} size={1.4} hide={/orbit_arm|_body/} />
      <DoorSign id="dawn" position={[1.15, 1.7, -2]} rotation={[0, -Math.PI / 2, 0]} held={held} />
      <DoorSign id="meridian" position={[-1.15, 1.7, -6]} rotation={[0, Math.PI / 2, 0]} held={held} />
      <DoorSign id="apogee" position={[1.15, 1.7, -10]} rotation={[0, -Math.PI / 2, 0]} held={held} />
      {playing ? null : <PreviewCamera />}
      <Walker
        coarse={coarse}
        playing={playing}
        onNear={onNear}
        onToggle={(id) => setOpen((current) => ({ ...current, [id]: !current[id] }))}
      />
    </>
  )
}
