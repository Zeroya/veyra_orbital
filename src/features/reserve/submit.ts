import type { ReservationInput } from './schema'

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function referenceCode() {
  const bytes = new Uint32Array(4)
  crypto.getRandomValues(bytes)
  let code = 'VY-'
  for (const value of bytes) {
    code += alphabet[value % alphabet.length]
  }
  return code
}

export async function submitReservation(input: ReservationInput) {
  await new Promise((resolve) => {
    window.setTimeout(resolve, 450)
  })
  // The address stands in for a failed request until the API stores one.
  if (input.email === 'fail@veyra.orbital') {
    throw new Error('The request did not go through. Nothing was held.')
  }
  return { reference: referenceCode() }
}
