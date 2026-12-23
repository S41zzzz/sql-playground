import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'vulnerable-sightings',
  order: 8,
  title: 'Sightings of vulnerable species',
  difficulty: 'medium',
  topic: 'JOIN',
  prompt:
    'List every observation of a species whose conservation status is vulnerable. Return the station name, the species common name, and the number of individuals. Row order does not matter.',
  hints: [
    'Observations connect to stations through surveys.',
    "Filter with conservation_status = 'vulnerable'.",
  ],
  solution: `SELECT stations.name, species.common_name, observations.individuals
FROM observations
JOIN surveys ON surveys.survey_id = observations.survey_id
JOIN stations ON stations.station_id = surveys.station_id
JOIN species ON species.species_id = observations.species_id
WHERE species.conservation_status = 'vulnerable';`,
  orderMatters: false,
}

export default challenge
