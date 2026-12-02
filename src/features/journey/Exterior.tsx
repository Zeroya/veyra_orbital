import { OrbitControls, Stars } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import { DownloadedModel } from './DownloadedModel'
import { modelUrls } from './models'
import type { JourneyStage } from './stages'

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
      desired.set(9, 33, 13)
      look.set(3.2, 37.6, 0)
    } else if (stage === 'launch') {
      desired.set(0, 1.65, 0.2)
      look.set(0, 1.4, -2.4)
    } else {
      desired.set(6.2, 2.4, 7.4)
      look.set(0, 1.1, 0)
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

export function Exterior({
  stage,
  reduced,
}: {
  stage: JourneyStage
  t: number
  reduced: boolean
}) {
  const background = stage === 'earth' ? '#1c3148' : stage === 'launch' ? '#1d3348' : '#07080c'

  return (
    <>
      <color attach="background" args={[background]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 10, 4]} intensity={1.45} />
      <CameraRig stage={stage} reduced={reduced} />
      {stage === 'earth' ? (
        <>
          <DownloadedModel url={modelUrls.earth} position={[0, 0, 0]} size={36} />
          <DownloadedModel url={modelUrls.rocket} position={[3.2, 36, 0]} size={5} axis="y" />
        </>
      ) : null}
      {stage === 'launch' ? (
        <>
          <DownloadedModel url={modelUrls.corridor} position={[0, 0, -1.2]} rotation={[0, Math.PI / 2, 0]} />
          <DownloadedModel url={modelUrls.suitA} position={[-0.55, 0, -0.35]} rotation={[0, 0.4, 0]} size={1.8} axis="y" />
          <DownloadedModel url={modelUrls.suitB} position={[0.55, 0, -0.9]} rotation={[0, -0.5, 0]} size={1.8} axis="y" />
          <DownloadedModel url={modelUrls.earth} position={[0, 1.1, -7]} size={2.4} />
        </>
      ) : null}
      {stage === 'space' || stage === 'rotate' ? (
        <>
          <Stars radius={50} depth={20} count={reduced ? 200 : 700} factor={2} fade speed={reduced ? 0 : 0.3} />
          <DownloadedModel url={modelUrls.earth} position={[-3.2, -0.4, -9]} size={4.2} />
          <DownloadedModel url={modelUrls.station} position={[5.5, 2.6, -14]} size={7} />
          <DownloadedModel url={modelUrls.shuttle} position={[0, 0, 0]} size={7} />
        </>
      ) : null}
      {stage === 'rotate' ? (
        <OrbitControls enablePan={false} enableZoom={false} autoRotate={!reduced} autoRotateSpeed={0.7} target={[0, 1.1, 0]} />
      ) : null}
    </>
  )
}
