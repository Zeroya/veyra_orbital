export type Question = {
  id: string
  question: string
  answer: string
}

export const questions: readonly Question[] = [
  {
    id: 'duration',
    question: 'How long is the stay?',
    answer:
      'Seven days. The week includes the ascent, the time on the station, and the return. The first flight windows open in 2031.',
  },
  {
    id: 'training',
    question: 'What training is required?',
    answer:
      'A medical check, a cabin briefing, and one day of emergency drills before the flight. It is preparation for the stay, not astronaut selection.',
  },
  {
    id: 'safety',
    question: 'How is the flight kept safe?',
    answer:
      'Veyra Orbital is a fictional private station in low Earth orbit, near 408 km. A reserve is a request for a later flight. The drills and the flight rules are walked through before anyone boards.',
  },
  {
    id: 'reserve',
    question: 'What does reserve mean?',
    answer:
      'A request to hold one place. Nothing is charged. You receive a short reference. It is not a ticket, and it is not a payment.',
  },
]
