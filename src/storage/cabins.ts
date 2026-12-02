export type CabinId = 'dawn' | 'meridian' | 'apogee'

export type Cabin = {
  id: CabinId
  name: string
  priceEth: string
  date: string
  summary: string
  taken: boolean
}

export const cabins: readonly Cabin[] = [
  {
    id: 'dawn',
    name: 'Dawn',
    priceEth: '1.8',
    date: '4 Mar 2031',
    summary: 'A cupola berth for two, low on the hull.',
    taken: false,
  },
  {
    id: 'meridian',
    name: 'Meridian',
    priceEth: '3.4',
    date: '18 Mar 2031',
    summary: 'A private cabin on the quiet side.',
    taken: true,
  },
  {
    id: 'apogee',
    name: 'Apogee',
    priceEth: '6.2',
    date: '2 Apr 2031',
    summary: 'The forward suite, one wide window on Earth.',
    taken: false,
  },
]

export function cabinById(id: CabinId): Cabin {
  const cabin = cabins.find((item) => item.id === id)
  if (!cabin) {
    throw new Error(`Unknown cabin ${id}`)
  }
  return cabin
}
