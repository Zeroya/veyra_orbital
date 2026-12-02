export const journeyStages = ['earth', 'launch', 'space', 'rotate', 'inside'] as const

export type JourneyStage = (typeof journeyStages)[number]

export function stageFromProgress(progress: number): { stage: JourneyStage; t: number } {
  const clamped = Math.min(0.999, Math.max(0, progress))
  const scaled = clamped * journeyStages.length
  const index = Math.floor(scaled)
  return { stage: journeyStages[index] ?? 'earth', t: scaled - index }
}
