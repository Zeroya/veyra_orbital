import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { Box3, Group, Mesh, Vector3 } from 'three'

const stationUrl = '/models/space-station.glb'

export function DownloadedModel({
  url = stationUrl,
  size = 5.4,
}: {
  url?: string
  size?: number
}) {
  const { scene } = useGLTF(url)
  const fitted = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (child instanceof Mesh) {
        child.frustumCulled = false
      }
    })
    const measured = new Box3().setFromObject(clone)
    const extent = measured.getSize(new Vector3())
    const basis = Math.max(extent.x, extent.y, extent.z) || 1
    clone.scale.setScalar(size / basis)
    clone.updateWorldMatrix(true, true)
    const grounded = new Box3().setFromObject(clone)
    const center = grounded.getCenter(new Vector3())
    clone.position.set(-center.x, -center.y, -center.z)
    const group = new Group()
    group.add(clone)
    return group
  }, [scene, size, url])

  return <primitive object={fitted} />
}

useGLTF.preload(stationUrl)
