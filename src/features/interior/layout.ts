import type { CabinId } from '../../storage/cabins'

export type Zone = {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export const walkZones: readonly Zone[] = [
  { minX: -1.15, maxX: 1.15, minZ: -11.6, maxZ: 0.9 },
  { minX: -4.35, maxX: -1.15, minZ: -4.35, maxZ: -1.65 },
  { minX: 1.15, maxX: 4.35, minZ: -7.35, maxZ: -4.65 },
  { minX: -4.55, maxX: -1.15, minZ: -11.15, maxZ: -8.15 },
]

export function canWalk(x: number, z: number): boolean {
  return walkZones.some((zone) => x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ)
}

export const doorMarkers: readonly {
  id: CabinId
  x: number
  z: number
}[] = [
  { id: 'dawn', x: -1.16, z: -3 },
  { id: 'meridian', x: 1.16, z: -6 },
  { id: 'apogee', x: -1.16, z: -9.6 },
]

export function nearestDoor(x: number, z: number): CabinId | null {
  let best: CabinId | null = null
  let bestDistance = 1.7
  for (const door of doorMarkers) {
    const distance = Math.hypot(x - door.x, z - door.z)
    if (distance < bestDistance) {
      best = door.id
      bestDistance = distance
    }
  }
  return best
}
