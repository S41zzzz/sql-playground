import { describe, expect, it } from 'vitest'
import { compareResults } from '../../src/checker/compare'

describe('compareResults', () => {
  it('passes when unordered rows match regardless of order', () => {
    const result = compareResults(
      { columns: ['name'], rows: [['Gull Point'], ['Redcedar Cove']] },
      { columns: ['name'], rows: [['Redcedar Cove'], ['Gull Point']] },
      false,
    )
    expect(result.passed).toBe(true)
  })

  it('fails ordered comparison when the same rows are in a different order', () => {
    const result = compareResults(
      { columns: ['name'], rows: [['Gull Point'], ['Redcedar Cove']] },
      { columns: ['name'], rows: [['Redcedar Cove'], ['Gull Point']] },
      true,
    )
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/order/i)
    expect(result.message).not.toMatch(/Redcedar|Gull/)
  })

  it('reports a column-count difference without showing expected values', () => {
    const result = compareResults(
      { columns: ['name'], rows: [['Redcedar Cove']] },
      { columns: ['name', 'region'], rows: [['Redcedar Cove', 'coast']] },
      false,
    )
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/1 column/)
    expect(result.message).toMatch(/expects 2/)
    expect(result.message).not.toMatch(/coast/)
  })

  it('reports a row-count difference', () => {
    const result = compareResults(
      { columns: ['name'], rows: [['Redcedar Cove']] },
      { columns: ['name'], rows: [['Redcedar Cove'], ['Gull Point']] },
      false,
    )
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/1 row/)
    expect(result.message).toMatch(/expects 2/)
  })

  it('treats NULL as distinct from an empty string', () => {
    const result = compareResults(
      { columns: ['notes'], rows: [['']] },
      { columns: ['notes'], rows: [[null]] },
      false,
    )
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/values do not match/)
  })

  it('treats duplicate rows as significant', () => {
    const result = compareResults(
      { columns: ['n'], rows: [[1], [1]] },
      { columns: ['n'], rows: [[1], [2]] },
      false,
    )
    expect(result.passed).toBe(false)
  })

  it('ignores column names and compares values by position', () => {
    const result = compareResults(
      { columns: ['station'], rows: [['Redcedar Cove']] },
      { columns: ['name'], rows: [['Redcedar Cove']] },
      false,
    )
    expect(result.passed).toBe(true)
  })
})
