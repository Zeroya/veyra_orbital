import { z } from 'zod'

export const missionIds = ['2031-03', '2031-06', '2031-09', '2031-12'] as const
export const cabinIds = ['observatory', 'quarter', 'suite'] as const

const phonePattern = /^[0-9+().\-\s]{7,20}$/

export const reservationSchema = z.object({
  missionId: z.enum(missionIds, { error: 'Choose a flight window.' }),
  cabin: z.enum(cabinIds, { error: 'Choose a cabin.' }),
  fullName: z
    .string({ error: 'Enter the name of the guest.' })
    .trim()
    .min(2, { error: 'Enter the name of the guest.' })
    .max(80, { error: 'Use 80 characters or fewer.' }),
  email: z.email({ error: 'Enter a valid email.' }),
  phone: z
    .string()
    .trim()
    .max(20, { error: 'Use 20 characters or fewer.' })
    .refine((value) => value.length === 0 || phonePattern.test(value), {
      error: 'Use digits and the usual phone separators, or leave this blank.',
    })
    .optional()
    .default(''),
  partySize: z
    .number({ error: 'Choose how many guests are coming.' })
    .int()
    .min(1, { error: 'At least one guest.' })
    .max(6, { error: 'A request holds up to six guests.' }),
  notes: z
    .string()
    .trim()
    .max(500, { error: 'Keep the note under 500 characters.' })
    .optional()
    .default(''),
})

export type ReservationInput = z.infer<typeof reservationSchema>
export type MissionId = (typeof missionIds)[number]
export type CabinId = (typeof cabinIds)[number]

export function fieldErrors(error: z.ZodError) {
  const issues: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!issues[key]) {
      issues[key] = issue.message
    }
  }
  return issues
}
