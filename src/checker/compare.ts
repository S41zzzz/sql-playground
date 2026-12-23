import type { SqlValue } from '../engine/types'

export type ResultTable = {
  columns: string[]
  rows: SqlValue[][]
}

export type CheckResult =
  | { passed: true; message: string }
  | { passed: false; message: string }

function cellKey(value: SqlValue): string {
  if (value === null) return 'null:'
  if (typeof value === 'number') return `number:${value}`
  if (typeof value === 'string') return `string:${value}`
  return `blob:${Array.from(value).join(',')}`
}

function rowKey(row: SqlValue[]): string {
  return row.map(cellKey).join('\u001f')
}

function valuesEqual(left: SqlValue, right: SqlValue): boolean {
  if (left === null || right === null) return left === right
  if (typeof left === 'number' && typeof right === 'number') {
    if (Number.isNaN(left) && Number.isNaN(right)) return true
    return left === right
  }
  if (typeof left === 'string' && typeof right === 'string') return left === right
  if (left instanceof Uint8Array && right instanceof Uint8Array) {
    if (left.length !== right.length) return false
    return left.every((byte, index) => byte === right[index])
  }
  return false
}

function rowsEqual(left: SqlValue[], right: SqlValue[]): boolean {
  if (left.length !== right.length) return false
  return left.every((value, index) => valuesEqual(value, right[index] ?? null))
}

function sortedKeys(rows: SqlValue[][]): string[] {
  return rows.map(rowKey).sort()
}

export function compareResults(
  actual: ResultTable,
  expected: ResultTable,
  orderMatters: boolean,
): CheckResult {
  if (actual.columns.length !== expected.columns.length) {
    return {
      passed: false,
      message: `Your query returned ${actual.columns.length} ${plural(actual.columns.length, 'column')}. This challenge expects ${expected.columns.length}.`,
    }
  }

  if (actual.rows.length !== expected.rows.length) {
    return {
      passed: false,
      message: `Your query returned ${actual.rows.length} ${plural(actual.rows.length, 'row')}. This challenge expects ${expected.rows.length}.`,
    }
  }

  if (orderMatters) {
    const mismatch = actual.rows.findIndex((row, index) => !rowsEqual(row, expected.rows[index] ?? []))
    if (mismatch === -1) {
      return { passed: true, message: 'Correct. Your result matches the expected rows, in the requested order.' }
    }

    const sameRowsAnyOrder =
      sortedKeys(actual.rows).join('\u001e') === sortedKeys(expected.rows).join('\u001e')
    if (sameRowsAnyOrder) {
      return {
        passed: false,
        message: 'The rows are right, but they are not in the order this challenge asks for.',
      }
    }

    return {
      passed: false,
      message: `The result has the right shape, but the values differ. The first difference is in row ${mismatch + 1}.`,
    }
  }

  const actualKeys = sortedKeys(actual.rows)
  const expectedKeys = sortedKeys(expected.rows)
  const same = actualKeys.length === expectedKeys.length && actualKeys.every((key, index) => key === expectedKeys[index])

  if (same) {
    return { passed: true, message: 'Correct. Your result matches the expected rows.' }
  }

  return {
    passed: false,
    message: 'The result has the right number of rows and columns, but the values do not match.',
  }
}

function plural(count: number, word: string): string {
  return count === 1 ? word : `${word}s`
}
