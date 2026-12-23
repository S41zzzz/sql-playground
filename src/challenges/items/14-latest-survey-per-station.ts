import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'latest-survey-per-station',
  order: 14,
  title: 'Latest survey at each station',
  difficulty: 'hard',
  topic: 'Window functions',
  prompt:
    'For each station, return its most recent survey. Columns: station name, surveyed_on, and habitat. If two surveys share that latest date, keep the one with the higher survey_id. Order by station name.',
  hints: [
    'ROW_NUMBER() OVER (PARTITION BY station_id ORDER BY surveyed_on DESC, survey_id DESC) numbers surveys inside each station.',
    'Keep the rows where that number is 1, then order by station name.',
  ],
  solution: `WITH ranked AS (
  SELECT stations.name,
         surveys.surveyed_on,
         surveys.habitat,
         ROW_NUMBER() OVER (
           PARTITION BY surveys.station_id
           ORDER BY surveys.surveyed_on DESC, surveys.survey_id DESC
         ) AS recency
  FROM surveys
  JOIN stations ON stations.station_id = surveys.station_id
)
SELECT name, surveyed_on, habitat
FROM ranked
WHERE recency = 1
ORDER BY name;`,
  orderMatters: true,
}

export default challenge
