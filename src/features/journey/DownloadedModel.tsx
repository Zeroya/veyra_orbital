import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import { Box3, DoubleSide, Group, Mesh, Vector3 } from 'three'

type Axis = 'x' | 'y' | 'z' | 'max'

export function DownloadedModel({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size,
  axis = 'max',
}: {
  url: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  size?: number
  axis?: Axis
}) {
  const { scene } = useGLTF(url)
  const fitted = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (child instanceof Mesh) {
        child.frustumCulled = false
        const materials = Array.isArray(child.material) ? child.material : [child.material]
        for (const material of materials) {
          material.side = DoubleSide
          if (url.endsWith('earth.glb') && 'map' in material) {
            material.metalness = 0
            material.roughness = 1
            if ('normalMap' in material) {
              material.normalMap = null
            }
            if ('metalnessMap' in material) {
              material.metalnessMap = null
            }
            if ('roughnessMap' in material) {
              material.roughnessMap = null
            }
            if ('aoMap' in material) {
              material.aoMap = null
            }
          }
        }
      }
    })
    const measured = new Box3().setFromObject(clone)
    const extent = measured.getSize(new Vector3())
    const basis = axis === 'max' ? Math.max(extent.x, extent.y, extent.z) : extent[axis]
    const scale = size ? size / (basis || 1) : 1
    clone.scale.setScalar(scale)
    clone.updateWorldMatrix(true, true)
    const grounded = new Box3().setFromObject(clone)
    const center = grounded.getCenter(new Vector3())
    clone.position.set(-center.x, -grounded.min.y, -center.z)
    const group = new Group()
    group.add(clone)
    return group
  }, [scene, size, axis, url])

  return <primitive object={fitted} position={position} rotation={rotation} />
}
