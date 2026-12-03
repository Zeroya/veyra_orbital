export const missions = [
  {
    id: '2031-03',
    label: 'March 2031',
    detail: '8–15 March. Seven days, ascent and return included.',
  },
  {
    id: '2031-06',
    label: 'June 2031',
    detail: '7–14 June. Seven days, ascent and return included.',
  },
  {
    id: '2031-09',
    label: 'September 2031',
    detail: '6–13 September. Seven days, ascent and return included.',
  },
  {
    id: '2031-12',
    label: 'December 2031',
    detail: '5–12 December. Seven days, ascent and return included.',
  },
] as const

export const cabins = [
  {
    id: 'observatory',
    label: 'Observatory',
    detail: 'A ring cabin with the long window. Holds one or two guests.',
  },
  {
    id: 'quarter',
    label: 'Quarter',
    detail: 'A quieter cabin off the spoke. For one guest, or two who share.',
  },
  {
    id: 'suite',
    label: 'Suite',
    detail: 'The larger cabin at the hub. Room for up to four.',
  },
] as const

export type MissionId = (typeof missions)[number]['id']
export type CabinId = (typeof cabins)[number]['id']

export function missionById(id: string) {
  return missions.find((mission) => mission.id === id)
}

export function cabinById(id: string) {
  return cabins.find((cabin) => cabin.id === id)
}
