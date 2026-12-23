import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'taxon-totals',
  order: 11,
  title: 'Taxa with large observation totals',
  difficulty: 'medium',
  topic: 'CTE',
  prompt:
    'Using a common table expression, total the individuals observed for each taxon. Return the taxon and the total. Keep only taxa whose total is greater than 200. Row order does not matter.',
  hints: [
    'Build a CTE that joins observations to species and sums individuals by taxon.',
    'Filter the CTE result with WHERE total_individuals > 200.',
  ],
  solution: `WITH taxon_totals AS (
  SELECT species.taxon, SUM(observations.individuals) AS total_individuals
  FROM observations
  JOIN species ON species.species_id = observations.species_id
  GROUP BY species.taxon
)
SELECT taxon, total_individuals
FROM taxon_totals
WHERE total_individuals > 200;`,
  orderMatters: false,
}

export default challenge
