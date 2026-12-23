import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'surveys-per-station',
  order: 5,
  title: 'Surveys at each station',
  difficulty: 'easy',
  topic: 'GROUP BY',
  prompt:
    'Count the surveys recorded at each station. Return the station name and the survey count. Every station has at least one survey. Row order does not matter.',
  hints: [
    'Join surveys to stations, then GROUP BY the station.',
    'COUNT(*) or COUNT(survey_id) both work here.',
  ],
  solution: `SELECT stations.name, COUNT(*) AS survey_count
FROM stations
JOIN surveys ON surveys.station_id = stations.station_id
GROUP BY stations.station_id, stations.name;`,
  orderMatters: false,
}

export default challenge
