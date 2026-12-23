import type { Database } from 'sql.js'
import type { ColumnInfo, ForeignKeyInfo, SchemaInfo, TableInfo } from './types'

function quoteIdent(name: string): string {
  return `"${name.replaceAll('"', '""')}"`
}

function readTables(db: Database): string[] {
  const result = db.exec(
    `SELECT name FROM sqlite_master
     WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
     ORDER BY name`,
  )
  const table = result[0]
  if (!table) return []
  return table.values.map((row) => String(row[0]))
}

function readColumns(db: Database, tableName: string): ColumnInfo[] {
  const result = db.exec(`PRAGMA table_info(${quoteIdent(tableName)})`)
  const info = result[0]
  if (!info) return []

  return info.values.map((row) => ({
    name: String(row[1]),
    type: String(row[2] || 'ANY'),
    notNull: Number(row[3]) === 1,
    defaultValue: row[4] === null || row[4] === undefined ? null : String(row[4]),
    primaryKey: Number(row[5]) > 0,
  }))
}

function readForeignKeys(db: Database, tableName: string): ForeignKeyInfo[] {
  const result = db.exec(`PRAGMA foreign_key_list(${quoteIdent(tableName)})`)
  const info = result[0]
  if (!info) return []

  return info.values.map((row) => ({
    toTable: String(row[2]),
    fromColumn: String(row[3]),
    toColumn: String(row[4]),
  }))
}

function readRowCount(db: Database, tableName: string): number {
  const result = db.exec(`SELECT COUNT(*) FROM ${quoteIdent(tableName)}`)
  const value = result[0]?.values[0]?.[0]
  return typeof value === 'number' ? value : Number(value ?? 0)
}

export function readSchema(db: Database): SchemaInfo {
  const tables: TableInfo[] = readTables(db).map((name) => ({
    name,
    columns: readColumns(db, name),
    foreignKeys: readForeignKeys(db, name),
    rowCount: readRowCount(db, name),
  }))

  return { tables }
}
