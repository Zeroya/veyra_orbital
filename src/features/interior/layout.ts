import type { CabinId } from '../../storage/cabins'

export type Zone = {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export const walkZones: readonly Zone[] = [
  { minX: -1.55, maxX: 1.55, minZ: -12.2, maxZ: 0.8 },
  { minX: 1.55, maxX: 13.2, minZ: -7.4, maxZ: 3.4 },
  { minX: -13.2, maxX: -1.55, minZ: -11.4, maxZ: -0.6 },
  { minX: 1.55, maxX: 13.2, minZ: -15.4, maxZ: -4.6 },
]

export function canWalk(x: number, z: number): boolean {
  return walkZones.some((zone) => x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ)
}

export const doorMarkers: readonly {
  id: CabinId
  x: number
  z: number
}[] = [
  { id: 'dawn', x: 1.7, z: -2 },
  { id: 'meridian', x: -1.7, z: -6 },
  { id: 'apogee', x: 1.7, z: -10 },
]

export function nearestDoor(x: number, z: number): CabinId | null {
  let best: CabinId | null = null
  let bestDistance = 2.2
  for (const door of doorMarkers) {
    const distance = Math.hypot(x - door.x, z - door.z)
    if (distance < bestDistance) {
      best = door.id
      bestDistance = distance
    }
  }
  return best
}
