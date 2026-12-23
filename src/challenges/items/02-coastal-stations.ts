import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'coastal-stations',
  order: 2,
  title: 'Stations on the coast',
  difficulty: 'intro',
  topic: 'WHERE',
  prompt:
    'Which stations sit in the coast region? Return the columns name and elevation_m. Row order does not matter.',
  hints: [
    'Filter rows with WHERE.',
    "The region value is the text 'coast'.",
  ],
  solution: "SELECT name, elevation_m FROM stations WHERE region = 'coast';",
  orderMatters: false,
}

export default challenge
