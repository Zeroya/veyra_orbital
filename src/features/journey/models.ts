import { useGLTF } from '@react-three/drei'

export const modelUrls = {
  rocket: '/models/saturn-v.glb',
  shuttle: '/models/space-shuttle-a.glb',
  suitA: '/models/gemini-spacesuit.glb',
  suitB: '/models/mercury-spacesuit.glb',
  station: '/models/iss-b.glb',
  earth: '/models/earth.glb',
  corridor: '/models/corridor.glb',
  room: '/models/room.glb',
  door: '/models/door.glb',
} as const

for (const url of Object.values(modelUrls)) {
  useGLTF.preload(url)
}
