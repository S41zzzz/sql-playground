import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'unobserved-species',
  order: 6,
  title: 'Species never recorded',
  difficulty: 'easy',
  topic: 'LEFT JOIN',
  prompt:
    'Which species have never appeared in an observation? Return common_name. Row order does not matter.',
  hints: [
    'A LEFT JOIN keeps species that have no matching observation.',
    'After the join, unmatched observations have a NULL observation_id.',
  ],
  solution: `SELECT species.common_name
FROM species
LEFT JOIN observations ON observations.species_id = species.species_id
WHERE observations.observation_id IS NULL;`,
  orderMatters: false,
}

export default challenge
