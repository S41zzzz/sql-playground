import type { Database, SqlJsStatic } from 'sql.js'
import { SEED_SQL } from './seed'

export function openSeededDatabase(SQL: SqlJsStatic): Database {
  const db = new SQL.Database()
  db.exec(SEED_SQL)
  db.exec('PRAGMA foreign_keys = ON;')
  return db
}
