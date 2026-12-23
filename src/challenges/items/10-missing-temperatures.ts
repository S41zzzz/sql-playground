import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'missing-temperatures',
  order: 10,
  title: 'Days the temperature sensor failed',
  difficulty: 'medium',
  topic: 'NULL',
  prompt:
    'Find weather readings where the temperature is missing. Return the station name, the observation date, and the rainfall in millimetres. Row order does not matter.',
  hints: [
    'Missing values are NULL. Use IS NULL, not = NULL.',
    'Join weather_daily to stations to get the station name.',
  ],
  solution: `SELECT stations.name, weather_daily.observed_on, weather_daily.rainfall_mm
FROM weather_daily
JOIN stations ON stations.station_id = weather_daily.station_id
WHERE weather_daily.temp_c IS NULL;`,
  orderMatters: false,
}

export default challenge
