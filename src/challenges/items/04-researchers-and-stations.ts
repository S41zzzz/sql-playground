import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'researchers-and-stations',
  order: 4,
  title: 'Who works where',
  difficulty: 'easy',
  topic: 'JOIN',
  prompt:
    'Show each researcher with the station they belong to. Return full_name and the station name. Row order does not matter.',
  hints: [
    'researchers.station_id matches stations.station_id.',
    'JOIN stations ON stations.station_id = researchers.station_id.',
  ],
  solution: `SELECT researchers.full_name, stations.name
FROM researchers
JOIN stations ON stations.station_id = researchers.station_id;`,
  orderMatters: false,
}

export default challenge
