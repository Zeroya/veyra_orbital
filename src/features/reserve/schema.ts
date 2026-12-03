import { reservationSchema } from '../../../shared/reservation'

export { fieldErrors, reservationSchema, type ReservationInput } from '../../../shared/reservation'

export const missionStepSchema = reservationSchema.pick({ missionId: true })
export const cabinStepSchema = reservationSchema.pick({ cabin: true })
export const guestStepSchema = reservationSchema.pick({
  fullName: true,
  email: true,
  phone: true,
  partySize: true,
  notes: true,
})
