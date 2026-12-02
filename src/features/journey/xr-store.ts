type EnterVR = () => Promise<unknown>

let enter: EnterVR | null = null

export function registerVR(enterVR: EnterVR) {
  enter = enterVR
}

export function enterShipVR(): Promise<unknown> {
  if (!enter) {
    return Promise.reject(new Error('The ship view is not ready.'))
  }
  return enter()
}
