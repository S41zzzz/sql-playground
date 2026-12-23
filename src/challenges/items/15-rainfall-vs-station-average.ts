import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'rainfall-vs-station-average',
  order: 15,
  title: 'Rainfall against the station average',
  difficulty: 'hard',
  topic: 'Window functions',
  prompt:
    'For weather readings at stations that have a lab, show each day’s rainfall beside that station’s average rainfall. Return the station name, observed_on, rainfall_mm, and station_avg_rainfall. Order by station name, then by observed_on.',
  hints: [
    'stations.has_lab is 1 when the station has a lab.',
    'AVG(rainfall_mm) OVER (PARTITION BY station_id) repeats the station average on every row.',
  ],
  solution: `SELECT stations.name,
       weather_daily.observed_on,
       weather_daily.rainfall_mm,
       AVG(weather_daily.rainfall_mm) OVER (PARTITION BY weather_daily.station_id) AS station_avg_rainfall
FROM weather_daily
JOIN stations ON stations.station_id = weather_daily.station_id
WHERE stations.has_lab = 1
ORDER BY stations.name, weather_daily.observed_on;`,
  orderMatters: true,
}

export default challenge
