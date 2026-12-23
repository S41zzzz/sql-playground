import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'rainfall-running-total',
  order: 13,
  title: 'Running rainfall at Redcedar Cove',
  difficulty: 'hard',
  topic: 'Window functions',
  prompt:
    'For Redcedar Cove only, show each daily rainfall and the running total of rainfall up to that day. Return observed_on, rainfall_mm, and running_rainfall_mm. Order by observed_on from earliest to latest.',
  hints: [
    "Redcedar Cove has station_id 1. You can also filter by the station name.",
    'SUM(rainfall_mm) OVER (ORDER BY observed_on) builds the running total.',
  ],
  solution: `SELECT observed_on,
       rainfall_mm,
       SUM(rainfall_mm) OVER (ORDER BY observed_on) AS running_rainfall_mm
FROM weather_daily
WHERE station_id = 1
ORDER BY observed_on;`,
  orderMatters: true,
}

export default challenge
