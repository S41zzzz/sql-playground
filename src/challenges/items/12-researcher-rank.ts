import type { Challenge } from '../types'

const challenge: Challenge = {
  id: 'researcher-rank',
  order: 12,
  title: 'Rank researchers by surveys led',
  difficulty: 'hard',
  topic: 'Window functions',
  prompt:
    'Rank researchers by how many surveys they led. Include researchers who led none, with a count of 0. Return full_name, survey_count, and survey_rank. Use RANK so ties share a rank. Order by survey_rank, then by full_name.',
  hints: [
    'A LEFT JOIN keeps researchers with no surveys. COUNT(survey_id) ignores the NULL from that join.',
    'RANK() OVER (ORDER BY survey_count DESC) assigns the rank. Wrap the counts in a CTE or subquery before ranking if that is clearer.',
  ],
  solution: `WITH survey_counts AS (
  SELECT researchers.full_name, COUNT(surveys.survey_id) AS survey_count
  FROM researchers
  LEFT JOIN surveys ON surveys.researcher_id = researchers.researcher_id
  GROUP BY researchers.researcher_id, researchers.full_name
)
SELECT full_name,
       survey_count,
       RANK() OVER (ORDER BY survey_count DESC) AS survey_rank
FROM survey_counts
ORDER BY survey_rank, full_name;`,
  orderMatters: true,
}

export default challenge
