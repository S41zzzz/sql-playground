export type Difficulty = 'intro' | 'easy' | 'medium' | 'hard'

export type Challenge = {
  id: string
  order: number
  title: string
  difficulty: Difficulty
  topic: string
  prompt: string
  hints: string[]
  solution: string
  orderMatters: boolean
}
