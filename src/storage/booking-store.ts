import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { cabinById, type CabinId } from './cabins'

type BookingState = {
  held: Partial<Record<CabinId, true>>
  hold: (id: CabinId) => void
  release: (id: CabinId) => void
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      held: {},
      hold: (id) =>
        set((state) => ({
          held: { ...state.held, [id]: true },
        })),
      release: (id) =>
        set((state) => {
          const held = { ...state.held }
          delete held[id]
          return { held }
        }),
    }),
    { name: 'veyra-cabin-holds' },
  ),
)

export function cabinStatus(id: CabinId, held: Partial<Record<CabinId, true>>) {
  const cabin = cabinById(id)
  if (cabin.taken) {
    return 'booked' as const
  }
  if (held[id]) {
    return 'yours' as const
  }
  return 'open' as const
}
