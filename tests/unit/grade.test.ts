import { describe, expect, it } from 'vitest'
import { gradeOutcomes } from '../../src/checker/grade'
import type { Challenge } from '../../src/challenges/types'

const challenge: Challenge = {
  id: 'example',
  order: 1,
  title: 'Example',
  difficulty: 'intro',
  topic: 'SELECT',
  prompt: 'Return the station names.',
  hints: ['Use the stations table.'],
  solution: 'SELECT name FROM stations;',
  orderMatters: false,
}

describe('gradeOutcomes', () => {
  it('passes a matching result', () => {
    const table = {
      kind: 'rows' as const,
      columns: ['name'],
      rows: [['Redcedar Cove']],
      truncated: false,
      totalRows: 1,
      elapsedMs: 1,
    }
    expect(gradeOutcomes(challenge, table, table).passed).toBe(true)
  })

  it('explains a SQL error without treating it as a wrong answer shape', () => {
    const expected = {
      kind: 'rows' as const,
      columns: ['name'],
      rows: [['Redcedar Cove']],
      truncated: false,
      totalRows: 1,
      elapsedMs: 1,
    }
    const result = gradeOutcomes(challenge, { kind: 'error', message: 'There is no table named harbour.' }, expected)
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/no table named harbour/)
  })

  it('asks for a result table when the statement returns nothing', () => {
    const expected = {
      kind: 'rows' as const,
      columns: ['name'],
      rows: [['Redcedar Cove']],
      truncated: false,
      totalRows: 1,
      elapsedMs: 1,
    }
    const result = gradeOutcomes(
      challenge,
      { kind: 'statement', rowsModified: 0, elapsedMs: 1 },
      expected,
    )
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/result table/)
  })
})
