import type { Database, SqlValue as SqlJsValue } from 'sql.js'
import { explainSqlError } from './errors'
import type { QueryOutcome, SqlValue } from './types'

export const DISPLAY_ROW_LIMIT = 250
export const CHECK_ROW_LIMIT = 5_000
export const MAX_SQL_LENGTH = 20_000

function normalizeValue(value: SqlJsValue): SqlValue {
  if (value === null || typeof value === 'string' || typeof value === 'number') {
    return value
  }
  if (value instanceof Uint8Array) {
    return value
  }
  return String(value)
}

export function runSql(
  db: Database,
  sql: string,
  options: { maxRows: number },
): QueryOutcome {
  const trimmed = sql.trim()
  if (!trimmed) {
    return { kind: 'error', message: 'Write a query before running it.' }
  }
  if (trimmed.length > MAX_SQL_LENGTH) {
    return {
      kind: 'error',
      message: `This query is longer than ${MAX_SQL_LENGTH.toLocaleString('en')} characters. Shorten it and try again.`,
    }
  }

  const started = performance.now()
  try {
    let statementCount = 0
    let sawResult = false
    let columns: string[] = []
    let rows: SqlValue[][] = []
    let totalRows = 0

    for (const statement of db.iterateStatements(trimmed)) {
      statementCount += 1
      try {
        const nextColumns = statement.getColumnNames()
        if (nextColumns.length === 0) {
          while (statement.step()) {
            // Drain statements that do not return a result table.
          }
          continue
        }

        sawResult = true
        columns = nextColumns
        rows = []
        totalRows = 0
        while (statement.step()) {
          totalRows += 1
          if (rows.length < options.maxRows) {
            rows.push(statement.get().map(normalizeValue))
          }
        }
      } finally {
        statement.free()
      }
    }

    const elapsedMs = Math.max(0, Math.round(performance.now() - started))

    if (statementCount === 0) {
      return { kind: 'error', message: 'Write a query before running it.' }
    }

    if (!sawResult) {
      return {
        kind: 'statement',
        rowsModified: db.getRowsModified(),
        elapsedMs,
      }
    }

    if (totalRows === 0) {
      return { kind: 'empty', columns, elapsedMs }
    }

    return {
      kind: 'rows',
      columns,
      rows,
      truncated: totalRows > rows.length,
      totalRows,
      elapsedMs,
    }
  } catch (error) {
    return { kind: 'error', message: explainSqlError(error) }
  }
}
