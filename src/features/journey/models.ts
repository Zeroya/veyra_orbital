import { useGLTF } from '@react-three/drei'

export const modelUrls = {
  rocket: '/models/rocket-color.glb',
  shuttle: '/models/shuttle-color.glb',
  ship: '/models/ship-color.glb',
  suitA: '/models/gemini-spacesuit.glb',
  suitB: '/models/mercury-spacesuit.glb',
  earth: '/models/earth-surface.glb',
  pad: '/models/launch-pad.glb',
  corridor: '/models/corridor.glb',
  room: '/models/room.glb',
  door: '/models/door.glb',
  bunk: '/models/bunk.glb',
  locker: '/models/locker.glb',
  chair: '/models/chair.glb',
  table: '/models/table.glb',
  terminal: '/models/terminal.glb',
  medical: '/models/medical.glb',
  oxygen: '/models/oxygen.glb',
  console: '/models/console.glb',
  cryo: '/models/cryo.glb',
  crate: '/models/crate.glb',
  lamp: '/models/lamp.glb',
  holo: '/models/holo.glb',
} as const

for (const url of Object.values(modelUrls)) {
  useGLTF.preload(url)
}
