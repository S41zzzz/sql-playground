import type { Challenge } from '../challenges/types'
import type { QueryOutcome } from '../engine/types'
import { compareResults, type CheckResult, type ResultTable } from './compare'

export function tableFromOutcome(outcome: QueryOutcome): ResultTable | null {
  if (outcome.kind === 'rows') {
    return { columns: outcome.columns, rows: outcome.rows }
  }
  if (outcome.kind === 'empty') {
    return { columns: outcome.columns, rows: [] }
  }
  return null
}

export function gradeOutcomes(
  challenge: Challenge,
  actual: QueryOutcome,
  expected: QueryOutcome,
): CheckResult {
  if (actual.kind === 'error') {
    return { passed: false, message: actual.message }
  }

  if (expected.kind !== 'rows' && expected.kind !== 'empty') {
    return {
      passed: false,
      message: 'This challenge could not be graded because its reference solution did not return a table.',
    }
  }

  if (actual.kind === 'statement') {
    return {
      passed: false,
      message: 'This challenge expects a result table. The statement ran, but it did not return rows.',
    }
  }

  if (actual.kind === 'rows' && actual.truncated) {
    return {
      passed: false,
      message: 'This query returned more rows than the checker will compare. Add a filter or a LIMIT.',
    }
  }

  const actualTable = tableFromOutcome(actual)
  const expectedTable = tableFromOutcome(expected)
  if (!actualTable || !expectedTable) {
    return { passed: false, message: 'This challenge expects a result table.' }
  }

  return compareResults(actualTable, expectedTable, challenge.orderMatters)
}
