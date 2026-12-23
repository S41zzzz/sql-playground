import { afterEach, describe, expect, it } from 'vitest'
import type { Database } from 'sql.js'
import { openTestDatabase } from './helpers'
import { readSchema } from '../../src/engine/schema'
import { runSql } from '../../src/engine/run'

let db: Database | null = null

afterEach(() => {
  db?.close()
  db = null
})

describe('query engine', () => {
  it('returns rows from a SELECT', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, 'SELECT name FROM stations ORDER BY station_id LIMIT 2', { maxRows: 50 })
    expect(outcome.kind).toBe('rows')
    if (outcome.kind !== 'rows') return
    expect(outcome.columns).toEqual(['name'])
    expect(outcome.rows).toEqual([['Redcedar Cove'], ['Gull Point']])
  })

  it('returns an empty result with column names when no rows match', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, "SELECT name FROM stations WHERE region = 'desert'", { maxRows: 50 })
    expect(outcome).toMatchObject({ kind: 'empty', columns: ['name'] })
  })

  it('reports statements that return no result table', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, "UPDATE stations SET name = name WHERE station_id = 1", { maxRows: 50 })
    expect(outcome.kind).toBe('statement')
    if (outcome.kind !== 'statement') return
    expect(outcome.rowsModified).toBe(1)
  })

  it('keeps NULL values as null', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, 'SELECT conservation_status FROM species WHERE species_id = 24', { maxRows: 10 })
    expect(outcome.kind).toBe('rows')
    if (outcome.kind !== 'rows') return
    expect(outcome.rows[0]?.[0]).toBeNull()
  })

  it('truncates large results for display while reporting the full row count', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, 'SELECT reading_id FROM weather_daily', { maxRows: 10 })
    expect(outcome.kind).toBe('rows')
    if (outcome.kind !== 'rows') return
    expect(outcome.rows).toHaveLength(10)
    expect(outcome.totalRows).toBe(140)
    expect(outcome.truncated).toBe(true)
  })

  it('explains a missing table', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, 'SELECT * FROM harbours', { maxRows: 10 })
    expect(outcome.kind).toBe('error')
    if (outcome.kind !== 'error') return
    expect(outcome.message).toMatch(/no table named harbours/i)
  })

  it('explains a syntax error', async () => {
    db = await openTestDatabase()
    const outcome = runSql(db, 'SELECT name FORM stations', { maxRows: 10 })
    expect(outcome.kind).toBe('error')
    if (outcome.kind !== 'error') return
    expect(outcome.message).toMatch(/could not parse/i)
  })

  it('reads tables, columns, keys, and foreign keys', async () => {
    db = await openTestDatabase()
    const schema = readSchema(db)
    const stations = schema.tables.find((table) => table.name === 'stations')
    const researchers = schema.tables.find((table) => table.name === 'researchers')
    expect(stations?.columns.some((column) => column.name === 'station_id' && column.primaryKey)).toBe(true)
    expect(researchers?.foreignKeys).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ fromColumn: 'station_id', toTable: 'stations', toColumn: 'station_id' }),
      ]),
    )
    expect(stations?.rowCount).toBe(10)
  })

  it('does not let a mutation on one connection change a freshly opened database', async () => {
    db = await openTestDatabase()
    runSql(db, "DELETE FROM stations", { maxRows: 10 })
    const fresh = await openTestDatabase()
    const outcome = runSql(fresh, 'SELECT COUNT(*) AS n FROM stations', { maxRows: 10 })
    fresh.close()
    expect(outcome.kind).toBe('rows')
    if (outcome.kind !== 'rows') return
    expect(outcome.rows[0]?.[0]).toBe(10)
  })
})
