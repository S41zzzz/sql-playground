import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'above-average-surveyors',
  order: 9,
  title: 'Above the average survey load',
  difficulty: 'medium',
  topic: 'Subquery',
  prompt:
    'Which researchers led more surveys than the average number led by researchers who led at least one survey? Return full_name and the survey count. Automated surveys with no researcher do not count. Row order does not matter.',
  hints: [
    'First count surveys per researcher, ignoring rows where researcher_id is NULL.',
    'Compare each count with a subquery that averages those counts.',
  ],
  solution: `SELECT researchers.full_name, COUNT(*) AS survey_count
FROM researchers
JOIN surveys ON surveys.researcher_id = researchers.researcher_id
GROUP BY researchers.researcher_id, researchers.full_name
HAVING COUNT(*) > (
  SELECT AVG(survey_count)
  FROM (
    SELECT COUNT(*) AS survey_count
    FROM surveys
    WHERE researcher_id IS NOT NULL
    GROUP BY researcher_id
  )
);`,
  orderMatters: false,
}

export default challenge
