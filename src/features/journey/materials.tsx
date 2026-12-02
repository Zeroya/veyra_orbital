import { DataTexture, NearestFilter, RGBAFormat, SRGBColorSpace } from 'three'

const steps = new Uint8Array([
  72, 72, 72, 255,
  150, 150, 150, 255,
  255, 255, 255, 255,
])

export const toonGradient = new DataTexture(steps, 3, 1)
toonGradient.format = RGBAFormat
toonGradient.magFilter = NearestFilter
toonGradient.minFilter = NearestFilter
toonGradient.colorSpace = SRGBColorSpace
toonGradient.needsUpdate = true

export function Toon({ color }: { color: string }) {
  return <meshToonMaterial color={color} gradientMap={toonGradient} />
}
