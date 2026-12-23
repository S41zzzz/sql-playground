import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'busy-stations',
  order: 7,
  title: 'Stations with more than six surveys',
  difficulty: 'medium',
  topic: 'HAVING',
  prompt:
    'Which stations have more than six surveys? Return the station name and the survey count. Row order does not matter.',
  hints: [
    'Count surveys per station first.',
    'HAVING filters groups after COUNT. WHERE cannot filter on an aggregate.',
  ],
  solution: `SELECT stations.name, COUNT(*) AS survey_count
FROM stations
JOIN surveys ON surveys.station_id = stations.station_id
GROUP BY stations.station_id, stations.name
HAVING COUNT(*) > 6;`,
  orderMatters: false,
}

export default challenge
