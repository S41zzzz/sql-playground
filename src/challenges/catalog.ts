import type { Challenge } from './types'

const modules = import.meta.glob<{ default: Challenge }>('./items/*.ts', { eager: true })

export const challenges: Challenge[] = Object.values(modules)
  .map((module) => module.default)
  .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id))

export function challengeById(id: string): Challenge | undefined {
  return challenges.find((challenge) => challenge.id === id)
}
