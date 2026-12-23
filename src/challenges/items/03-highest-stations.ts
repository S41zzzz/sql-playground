import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'highest-stations',
  order: 3,
  title: 'Five highest stations',
  difficulty: 'easy',
  topic: 'ORDER BY',
  prompt:
    'Return the five highest stations. Columns: name and elevation_m. Order the rows from highest elevation to lowest.',
  hints: [
    'ORDER BY elevation_m DESC puts the highest station first.',
    'LIMIT 5 keeps only the first five rows of that ordered result.',
  ],
  solution: 'SELECT name, elevation_m FROM stations ORDER BY elevation_m DESC LIMIT 5;',
  orderMatters: true,
}

export default challenge
