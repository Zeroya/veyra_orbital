import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import {
  Box3,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector3,
} from 'three'

const stationUrl = '/models/space-station.glb'

function silver(source: MeshStandardMaterial) {
  const metal = new MeshPhysicalMaterial({
    map: source.map,
    normalMap: source.normalMap,
    normalScale: source.normalScale?.clone(),
    aoMap: source.aoMap,
    color: '#f4f4f4',
    metalness: 1,
    roughness: 0.2,
    envMapIntensity: 1.45,
    clearcoat: 0.45,
    clearcoatRoughness: 0.18,
  })
  metal.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)));
       diffuseColor.rgb = mix(vec3(0.62), diffuseColor.rgb, 0.72);`,
    )
  }
  return metal
}

export function DownloadedModel({
  url = stationUrl,
  size = 6.6,
}: {
  url?: string
  size?: number
}) {
  const { scene } = useGLTF(url)
  const fitted = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((child) => {
      if (!(child instanceof Mesh)) {
        return
      }
      if (child.name.includes('glow')) {
        child.visible = false
        return
      }
      child.frustumCulled = false
      const source = child.material
      const list = Array.isArray(source) ? source : [source]
      const next = list.map((material) =>
        material instanceof MeshStandardMaterial ? silver(material) : material,
      )
      child.material = Array.isArray(source) ? next : next[0]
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
